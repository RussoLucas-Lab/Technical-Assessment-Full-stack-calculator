import type { BinaryOperation } from '../api/calculate'

export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

export type Key =
  | { type: 'digit'; digit: Digit }
  | { type: 'operation'; operation: BinaryOperation }
  | { type: 'point' | 'sign' | 'delete' | 'sqrt' | 'equals' }
  | { type: 'clear' }

export interface KeypadKey {
  key: Key
  label: string
  /** The accessible name, for labels that do not read well aloud. */
  name?: string
  /** What the key does on a keyboard, as `KeyboardEvent.key` values. */
  shortcuts?: string[]
  wide?: boolean
}

/** How each operation reads in the expression line. */
export const operationSymbols: Record<BinaryOperation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: '^',
  percentage: '% of',
}

function digit(value: Digit): KeypadKey {
  return { key: { type: 'digit', digit: value }, label: value, shortcuts: [value] }
}

/** The keypad, in reading order over four columns. */
export const keypad: KeypadKey[] = [
  { key: { type: 'clear' }, label: 'C', name: 'Clear', shortcuts: ['Escape'] },
  { key: { type: 'delete' }, label: '⌫', name: 'Delete last digit', shortcuts: ['Backspace'] },
  { key: { type: 'sqrt' }, label: '√', name: 'Square root' },
  { key: { type: 'operation', operation: 'power' }, label: 'xʸ', name: 'Power', shortcuts: ['^'] },
  digit('7'),
  digit('8'),
  digit('9'),
  { key: { type: 'operation', operation: 'divide' }, label: '÷', name: 'Divide', shortcuts: ['/'] },
  digit('4'),
  digit('5'),
  digit('6'),
  { key: { type: 'operation', operation: 'multiply' }, label: '×', name: 'Multiply', shortcuts: ['*'] },
  digit('1'),
  digit('2'),
  digit('3'),
  { key: { type: 'operation', operation: 'subtract' }, label: '−', name: 'Subtract', shortcuts: ['-'] },
  { key: { type: 'sign' }, label: '±', name: 'Change sign' },
  digit('0'),
  { key: { type: 'point' }, label: '.', name: 'Decimal point', shortcuts: ['.'] },
  { key: { type: 'operation', operation: 'add' }, label: '+', name: 'Add', shortcuts: ['+'] },
  { key: { type: 'operation', operation: 'percentage' }, label: '% of', shortcuts: ['%'], wide: true },
  { key: { type: 'equals' }, label: '=', name: 'Equals', shortcuts: ['=', 'Enter'], wide: true },
]

export function keyFromKeyboard(eventKey: string): Key | undefined {
  return keypad.find(({ shortcuts }) => shortcuts?.includes(eventKey))?.key
}
