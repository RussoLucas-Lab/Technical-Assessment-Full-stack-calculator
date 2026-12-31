const SIGNIFICANT_DIGITS = 15

/**
 * Rounds to 15 significant digits, which hides binary floating-point noise, and
 * uses scientific notation for numbers too long for the display.
 */
export function formatNumber(value: number): string {
  if (value === 0) return '0'

  const rounded = Number(value.toPrecision(SIGNIFICANT_DIGITS))
  const magnitude = Math.abs(rounded)
  if (magnitude >= 1e15 || magnitude < 1e-6) {
    // Built from `value`, because rounding the largest doubles gives Infinity.
    return value.toExponential(SIGNIFICANT_DIGITS - 1).replace(/\.?0+e/, 'e')
  }
  return String(rounded)
}
