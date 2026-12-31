import { expect, it } from 'vitest'
import { CalculationError, ConnectionError } from '../api/calculate'
import { messageFor } from './messages'

it.each([
  [new CalculationError('division_by_zero', 'API text'), /division by zero is not possible/i],
  [new CalculationError('undefined_result', 'API text'), /no real result/i],
  [new CalculationError('result_out_of_range', 'API text'), /too large/i],
  [new CalculationError('new_code', 'API text'), /^API text$/],
  [new ConnectionError('unreachable'), /could not be reached/i],
  [new ConnectionError('unexpected'), /unexpected answer/i],
  [new Error('defect'), /unexpected answer/i],
])('explains %s', (error, message) => {
  expect(messageFor(error)).toMatch(message)
})
