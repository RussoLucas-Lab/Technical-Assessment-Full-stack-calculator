import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Calculator } from './Calculator'

const fetch = vi.fn<typeof globalThis.fetch>()

beforeEach(() => {
  fetch.mockReset()
  vi.stubGlobal('fetch', fetch)
})

function answer(result: number) {
  fetch.mockResolvedValueOnce(Response.json({ result }))
}

function answerError(status: number, code: string) {
  fetch.mockResolvedValueOnce(Response.json({ error: { code, message: 'API text' } }, { status }))
}

function sentRequests(): unknown[] {
  return fetch.mock.calls.map(([, init]) => JSON.parse(init!.body as string))
}

async function click(...names: string[]) {
  const user = userEvent.setup()
  for (const name of names) await user.click(screen.getByRole('button', { name }))
}

const number = () => screen.getByTestId('number')
const expression = () => screen.getByTestId('expression')

describe('clicking keys', () => {
  it.each([
    [['2', 'Add', '3', 'Equals'], 'add', [2, 3], 5, '2 + 3 = 5'],
    [['2', 'Subtract', '5', 'Equals'], 'subtract', [2, 5], -3, '2 − 5 = -3'],
    [['4', 'Multiply', '2', 'Decimal point', '5', 'Equals'], 'multiply', [4, 2.5], 10, '4 × 2.5 = 10'],
    [['1', '0', 'Divide', '4', 'Equals'], 'divide', [10, 4], 2.5, '10 ÷ 4 = 2.5'],
    [['2', 'Power', '1', '0', 'Equals'], 'power', [2, 10], 1024, '2 ^ 10 = 1024'],
    [['1', '0', '% of', '2', '0', '0', 'Equals'], 'percentage', [10, 200], 20, '10 % of 200 = 20'],
    [['9', 'Square root'], 'sqrt', [9], 3, '√9 = 3'],
  ])('%j sends %s', async (keys, operation, operands, result, announcement) => {
    answer(result)
    render(<Calculator />)

    await click(...keys)

    await waitFor(() => expect(number()).toHaveTextContent(String(result)))
    expect(screen.getByRole('status')).toHaveTextContent(announcement)
    expect(sentRequests()).toEqual([{ operation, operands }])
  })

  it('shows the pending expression and marks the chosen operation', async () => {
    render(<Calculator />)

    await click('1', '0', '% of')

    expect(expression()).toHaveTextContent('10 % of')
    expect(screen.getByRole('button', { name: '% of' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Add' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('chains without sending the next operation to the API', async () => {
    answer(5)
    answer(20)
    render(<Calculator />)

    await click('2', 'Add', '3', 'Multiply')
    await waitFor(() => expect(expression()).toHaveTextContent('5 ×'))
    await click('4', 'Equals')

    await waitFor(() => expect(number()).toHaveTextContent('20'))
    expect(sentRequests()).toEqual([
      { operation: 'add', operands: [2, 3] },
      { operation: 'multiply', operands: [5, 4] },
    ])
  })
})

describe('keyboard', () => {
  it('calculates and announces the result', async () => {
    answer(42)
    render(<Calculator />)

    await userEvent.keyboard('6*7{Enter}')

    await waitFor(() => expect(number()).toHaveTextContent('42'))
    expect(screen.getByRole('status')).toHaveTextContent('6 × 7 = 42')
  })

  it.each([
    ['1.25{Backspace}', '1.2', ''],
    ['12{Escape}', '0', ''],
    ['8+', '8', '8 +'],
    ['8-', '8', '8 −'],
    ['8/', '8', '8 ÷'],
    ['8^', '8', '8 ^'],
    ['8%', '8', '8 % of'],
    ['5x', '5', ''],
    ['5{Control>}6{/Control}', '5', ''],
  ])('types %s', async (keys, shown, pending) => {
    render(<Calculator />)

    await userEvent.keyboard(keys)

    expect(number().textContent).toBe(shown)
    expect(expression().textContent).toBe(pending)
  })

  it('presses the focused key with Enter instead of calculating', async () => {
    render(<Calculator />)
    screen.getByRole('button', { name: '7' }).focus()

    await userEvent.keyboard('{Enter}{Enter}')

    expect(number().textContent).toBe('77')
  })

  it('calculates with Enter after a mouse click', async () => {
    answer(8)
    render(<Calculator />)

    await click('5')
    await userEvent.keyboard('+3{Enter}')

    await waitFor(() => expect(number()).toHaveTextContent('8'))
    expect(sentRequests()).toEqual([{ operation: 'add', operands: [5, 3] }])
  })
})

describe('errors', () => {
  it('explains a division by zero and starts again', async () => {
    answerError(422, 'division_by_zero')
    render(<Calculator />)

    await userEvent.keyboard('1/0=')
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Division by zero is not possible.'),
    )

    await userEvent.keyboard('7')
    expect(screen.getByRole('alert')).toBeEmptyDOMElement()
    expect(number().textContent).toBe('7')
  })

  it('keeps the calculation when the server cannot be reached, and retries it', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    answer(5)
    render(<Calculator />)

    await userEvent.keyboard('2+3=')
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('The server could not be reached.'),
    )
    expect(expression()).toHaveTextContent('2 +')
    expect(number()).toHaveTextContent('3')

    await userEvent.keyboard('=')
    await waitFor(() => expect(number()).toHaveTextContent('5'))
    expect(screen.getByRole('alert')).toBeEmptyDOMElement()
    expect(sentRequests()).toHaveLength(2)
  })
})

describe('while a request is in progress', () => {
  it('sends one request and shows that it is working', async () => {
    let respond!: (response: Response) => void
    fetch.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)))
    render(<Calculator />)

    await userEvent.keyboard('2+3==')

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Calculating…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '7' })).toHaveAttribute('aria-disabled', 'true')

    await act(async () => respond(Response.json({ result: 5 })))
    await waitFor(() => expect(number()).toHaveTextContent('5'))
    expect(screen.queryByText('Calculating…')).not.toBeInTheDocument()
  })

  it('abandons the request when the calculator is removed', async () => {
    fetch.mockReturnValueOnce(new Promise(() => {}))
    const { unmount } = render(<Calculator />)
    await userEvent.keyboard('9+1=')

    unmount()

    expect(fetch.mock.calls[0]![1]!.signal!.aborted).toBe(true)
  })
})
