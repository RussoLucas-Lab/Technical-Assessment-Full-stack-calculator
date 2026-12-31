import { describe, expect, it } from 'vitest'
import { formatNumber } from './format'

describe('formatNumber', () => {
  it.each([
    [5, '5'],
    [-3, '-3'],
    [2.5, '2.5'],
    [0, '0'],
    [-0, '0'],
    [0.1 + 0.2, '0.3'],
    [1 / 3, '0.333333333333333'],
    [1.1 * 1.1, '1.21'],
    [999999999999999, '999999999999999'],
    [999999999999999.9, '1e+15'],
    [1e15, '1e+15'],
    [1e20, '1e+20'],
    [-1.5e20, '-1.5e+20'],
    [0.000001, '0.000001'],
    [0.00000015, '1.5e-7'],
    [Number.MIN_VALUE, '4.94065645841247e-324'],
    [Number.MAX_VALUE, '1.79769313486232e+308'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatNumber(value)).toBe(expected)
  })
})
