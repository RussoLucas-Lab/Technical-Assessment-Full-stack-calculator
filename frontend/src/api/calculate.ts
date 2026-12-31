export type BinaryOperation = 'add' | 'subtract' | 'multiply' | 'divide' | 'power' | 'percentage'
export type Operation = BinaryOperation | 'sqrt'

export interface Calculation {
  operation: Operation
  operands: number[]
}

/** The API answered that the calculation has no result. */
export class CalculationError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'CalculationError'
    this.code = code
  }
}

/** No usable answer arrived, so the same request may work later. */
export class ConnectionError extends Error {
  readonly reason: 'unreachable' | 'unexpected'

  constructor(reason: 'unreachable' | 'unexpected') {
    super(`connection error: ${reason}`)
    this.name = 'ConnectionError'
    this.reason = reason
  }
}

const TIMEOUT_MS = 10_000
const GATEWAY_STATUSES = [502, 503, 504]

/** Asks the API for a result. Rejects with one of the two errors above. */
export async function calculate(calculation: Calculation, signal?: AbortSignal): Promise<number> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, TIMEOUT_MS)
  signal?.addEventListener('abort', abort)

  try {
    return await send(calculation, controller.signal)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

async function send(calculation: Calculation, signal: AbortSignal): Promise<number> {
  let status: number
  let text: string
  try {
    const response = await fetch('/api/v1/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(calculation),
      signal,
    })
    status = response.status
    text = await response.text()
  } catch {
    throw new ConnectionError('unreachable')
  }

  if (GATEWAY_STATUSES.includes(status)) throw new ConnectionError('unreachable')

  const body = parseJson(text)
  if (status === 200 && isObject(body) && typeof body.result === 'number') {
    return body.result
  }
  if (status >= 400 && status < 500 && isObject(body) && isObject(body.error)) {
    const { code, message } = body.error
    if (typeof code === 'string' && typeof message === 'string') {
      throw new CalculationError(code, message)
    }
  }
  throw new ConnectionError('unexpected')
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
