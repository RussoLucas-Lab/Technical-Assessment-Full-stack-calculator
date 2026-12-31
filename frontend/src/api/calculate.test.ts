import { afterEach, describe, expect, it, vi } from 'vitest'
import { calculate, CalculationError, ConnectionError } from './calculate'

const addition = { operation: 'add' as const, operands: [2, 3] }

function stubFetch(status: number, body: string) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(body, { status }))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

function stubFetchThatNeverAnswers() {
  vi.stubGlobal(
    'fetch',
    (_url: string, { signal }: { signal: AbortSignal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason))
      }),
  )
}

afterEach(() => {
  vi.useRealTimers()
})

describe('calculate', () => {
  it('posts the calculation and returns the result', async () => {
    const fetch = stubFetch(200, '{"operation":"add","operands":[2,3],"result":5}')

    await expect(calculate(addition)).resolves.toBe(5)

    const [url, init] = fetch.mock.calls[0]!
    expect(url).toBe('/api/v1/calculate')
    expect(init).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json' } })
    expect(JSON.parse(init!.body as string)).toEqual(addition)
  })

  it('reports an API error with its code and message', async () => {
    stubFetch(422, '{"error":{"code":"division_by_zero","message":"No result."}}')

    const error = await calculate(addition).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(CalculationError)
    expect(error).toMatchObject({ code: 'division_by_zero', message: 'No result.' })
  })

  it('reports a network failure as unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(calculate(addition)).rejects.toEqual(new ConnectionError('unreachable'))
  })

  it.each([502, 503, 504])('reports gateway status %d as unreachable', async (status) => {
    stubFetch(status, '')

    await expect(calculate(addition)).rejects.toMatchObject({ reason: 'unreachable' })
  })

  it.each([
    ['a page instead of JSON', 200, '<!doctype html>'],
    ['a success without a result', 200, '{}'],
    ['a result that is not a number', 200, '{"result":"5"}'],
    ['JSON null', 200, 'null'],
    ['an error without the expected shape', 400, '{"error":"no"}'],
    ['a server error', 500, '{"error":{"code":"internal_error","message":"Failed."}}'],
  ])('reports %s as unexpected', async (_name, status, body) => {
    stubFetch(status, body)

    await expect(calculate(addition)).rejects.toMatchObject({
      name: 'ConnectionError',
      reason: 'unexpected',
    })
  })

  it('gives up after ten seconds', async () => {
    vi.useFakeTimers()
    stubFetchThatNeverAnswers()
    const settled = vi.fn()
    const outcome = calculate(addition).catch(settled)

    await vi.advanceTimersByTimeAsync(9_999)
    expect(settled).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    await outcome
    expect(settled).toHaveBeenCalledWith(new ConnectionError('unreachable'))
  })

  it('stops when the caller aborts', async () => {
    stubFetchThatNeverAnswers()
    const controller = new AbortController()
    const outcome = calculate(addition, controller.signal)

    controller.abort()

    await expect(outcome).rejects.toBeInstanceOf(ConnectionError)
  })
})
