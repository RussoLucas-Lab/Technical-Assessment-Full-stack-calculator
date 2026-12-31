import { CalculationError, ConnectionError } from '../api/calculate'

const calculationMessages: Record<string, string> = {
  division_by_zero: 'Division by zero is not possible.',
  undefined_result: 'This calculation has no real result.',
  result_out_of_range: 'The result is too large to show.',
}

const connectionMessages = {
  unreachable: 'The server could not be reached. Press = to try again.',
  unexpected: 'The server gave an unexpected answer. Press = to try again.',
}

export function messageFor(error: unknown): string {
  if (error instanceof CalculationError) {
    return calculationMessages[error.code] ?? error.message
  }
  return connectionMessages[error instanceof ConnectionError ? error.reason : 'unexpected']
}
