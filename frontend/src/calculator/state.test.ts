import { describe, expect, it } from 'vitest'
import type { Digit, Key } from './keys'
import { displayText, expressionText, initialState, reducer, type State } from './state'

const named: Record<string, Key> = {
  '+': { type: 'operation', operation: 'add' },
  '-': { type: 'operation', operation: 'subtract' },
  '*': { type: 'operation', operation: 'multiply' },
  '/': { type: 'operation', operation: 'divide' },
  '^': { type: 'operation', operation: 'power' },
  '%': { type: 'operation', operation: 'percentage' },
  '.': { type: 'point' },
  '=': { type: 'equals' },
  s: { type: 'sign' },
  r: { type: 'sqrt' },
  d: { type: 'delete' },
  c: { type: 'clear' },
}

/** Presses one key per character: digits, and the letters and symbols above. */
function press(keys: string, state: State = initialState): State {
  return [...keys].reduce(
    (current, character) =>
      reducer(current, {
        type: 'key',
        key: named[character] ?? { type: 'digit', digit: character as Digit },
      }),
    state,
  )
}

const succeed = (state: State, result: number) => reducer(state, { type: 'succeeded', result })
const fail = (state: State, retryable: boolean) =>
  reducer(state, { type: 'failed', message: 'Failed.', retryable })

function request(state: State) {
  return state.status.type === 'pending' ? state.status.request : undefined
}

describe('number entry', () => {
  it.each([
    ['', '0'],
    ['007', '7'],
    ['1.5.2', '1.52'],
    ['.5', '0.5'],
    ['4s', '-4'],
    ['4ss', '4'],
    ['s5', '-5'],
    ['123d', '12'],
    ['1d', '0'],
    ['4sd', '0'],
    ['5.d', '5'],
    ['12c', '0'],
    ['1234567890123456', '123456789012345'],
    ['0.0012345678901234567', '0.00123456789012345'],
  ])('shows %j as %s', (keys, expected) => {
    expect(displayText(press(keys))).toBe(expected)
  })
})

describe('requests', () => {
  it.each([
    ['2+3=', 'add', [2, 3]],
    ['8+-3=', 'subtract', [8, 3]],
    ['4*2.5=', 'multiply', [4, 2.5]],
    ['1/0=', 'divide', [1, 0]],
    ['2^1s=', 'power', [2, -1]],
    ['10%200=', 'percentage', [10, 200]],
    ['9r', 'sqrt', [9]],
    ['9+r', 'sqrt', [9]],
    ['9+16r', 'sqrt', [16]],
  ])('sends %j as %s', (keys, operation, operands) => {
    expect(request(press(keys))).toEqual({ operation, operands })
  })

  it('sends nothing without a second number', () => {
    const state = press('4+=')

    expect(state.status.type).toBe('ready')
    expect(expressionText(state)).toBe('4 +')
  })

  it('sends nothing without an operation', () => {
    expect(press('4=').status.type).toBe('ready')
  })

  it('ignores every key while waiting', () => {
    const waiting = press('2+3=')

    expect(press('=7+c', waiting)).toBe(waiting)
  })
})

describe('results', () => {
  it('shows the result and the calculation', () => {
    const state = succeed(press('2+3='), 5)

    expect(displayText(state)).toBe('5')
    expect(expressionText(state)).toBe('2 + 3 =')
    expect(state.finished).toEqual({ expression: '2 + 3', result: '5' })
  })

  it('continues with the result at full precision', () => {
    const state = succeed(press('.1+.2='), 0.1 + 0.2)

    expect(displayText(state)).toBe('0.3')
    expect(request(press('*2=', state))?.operands).toEqual([0.1 + 0.2, 2])
  })

  it('chains from left to right', () => {
    const first = press('2+3*')
    expect(request(first)).toEqual({ operation: 'add', operands: [2, 3], next: 'multiply' })

    const second = succeed(first, 5)
    expect(displayText(second)).toBe('5')
    expect(expressionText(second)).toBe('5 ×')
    expect(request(press('4=', second))).toEqual({ operation: 'multiply', operands: [5, 4] })
  })

  it('starts a new number after a result', () => {
    const state = press('7', succeed(press('2+3='), 5))

    expect(displayText(state)).toBe('7')
    expect(expressionText(state)).toBe('')
  })

  it('changes the sign of a result but does not delete its digits', () => {
    const result = succeed(press('6*7='), 42)

    expect(displayText(press('d', result))).toBe('42')
    expect(displayText(press('s', result))).toBe('-42')
    expect(expressionText(press('s', result))).toBe('')
  })

  it('takes the root of the second number and keeps the first', () => {
    const state = succeed(press('9+16r'), 4)

    expect(displayText(state)).toBe('4')
    expect(state.finished?.expression).toBe('√16')
    expect(request(press('=', state))).toEqual({ operation: 'add', operands: [9, 4] })
    expect(request(press('7=', state))).toEqual({ operation: 'add', operands: [9, 7] })
  })

  it.each([
    ['10%', '10 % of'],
    ['1.+', '1 +'],
    ['2s^', '(-2) ^'],
    ['2s*', '-2 ×'],
  ])('writes %j as %s', (keys, expected) => {
    expect(expressionText(press(keys))).toBe(expected)
  })

  it('ignores an answer that nothing waits for', () => {
    expect(succeed(initialState, 5)).toBe(initialState)
  })
})

describe('calculation errors', () => {
  const failed = fail(press('1/0='), false)

  it('keeps the calculation visible', () => {
    expect(failed.status).toEqual({ type: 'calculation-error', message: 'Failed.' })
    expect(expressionText(failed)).toBe('1 ÷')
    expect(displayText(failed)).toBe('0')
  })

  it('starts again with a number or clear', () => {
    expect(press('7', failed)).toEqual(press('7'))
    expect(press('.', failed)).toEqual(press('.'))
    expect(press('c', failed)).toEqual(initialState)
  })

  it('ignores the other keys', () => {
    expect(press('=+srd', failed)).toBe(failed)
  })
})

describe('connection errors', () => {
  it('keeps the numbers and sends the same request with equals', () => {
    const waiting = press('2+3=')
    const failed = fail(waiting, true)

    expect(expressionText(failed)).toBe('2 +')
    expect(displayText(failed)).toBe('3')
    expect(request(press('=', failed))).toEqual(request(waiting))
  })

  it('repeats a square root', () => {
    expect(request(press('=', fail(press('9r'), true)))).toEqual({ operation: 'sqrt', operands: [9] })
  })

  it('repeats a chained operation and continues with it', () => {
    const retried = press('=', fail(press('2+3*'), true))

    expect(expressionText(succeed(retried, 5))).toBe('5 ×')
  })

  it('lets a digit replace the number that was sent', () => {
    const state = press('7', fail(press('2+3='), true))

    expect(displayText(state)).toBe('7')
    expect(expressionText(state)).toBe('2 +')
    expect(state.status.type).toBe('ready')
  })

  it('lets the number be corrected or cleared', () => {
    const failed = fail(press('2+34='), true)

    expect(displayText(press('d', failed))).toBe('3')
    expect(press('c', failed)).toEqual(initialState)
  })
})
