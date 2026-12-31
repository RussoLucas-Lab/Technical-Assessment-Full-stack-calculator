import type { BinaryOperation, Calculation } from '../api/calculate'
import { formatNumber } from './format'
import { type Key, operationSymbols } from './keys'

const MAX_DIGITS = 15

/** A number being typed keeps its text ("1."); a result keeps its full precision. */
type Operand = { type: 'typed'; text: string } | { type: 'result'; value: number }

interface Request extends Calculation {
  /** The operation to continue with, when it was pressed instead of equals. */
  next?: BinaryOperation
}

type Status =
  | { type: 'ready' }
  | { type: 'pending'; request: Request }
  /** The calculation has no result. Only a new number or clear continue. */
  | { type: 'calculation-error'; message: string }
  /** No usable answer arrived. Equals sends the request again. */
  | { type: 'connection-error'; message: string; request: Request }

export interface State {
  /** The first number and its operation, once an operation is chosen. */
  left: { operand: Operand; operation: BinaryOperation } | null
  /** The number on the display, or null while the second one is awaited. */
  current: Operand | null
  /** The calculation that produced the result on the display. */
  finished: { expression: string; result: string } | null
  status: Status
}

export type Action =
  | { type: 'key'; key: Key }
  | { type: 'succeeded'; result: number }
  | { type: 'failed'; message: string; retryable: boolean }

const zero: Operand = { type: 'typed', text: '0' }

export const initialState: State = {
  left: null,
  current: zero,
  finished: null,
  status: { type: 'ready' },
}

export function reducer(state: State, action: Action): State {
  if (action.type === 'key') {
    return state.status.type === 'pending' ? state : pressKey(state, action.key)
  }
  if (state.status.type !== 'pending') return state

  const { request } = state.status
  if (action.type === 'succeeded') return showResult(state, request, action.result)

  const { message } = action
  return {
    ...state,
    status: action.retryable
      ? { type: 'connection-error', message, request }
      : { type: 'calculation-error', message },
  }
}

function pressKey(state: State, key: Key): State {
  if (key.type === 'clear') return initialState

  const startsNumber = key.type === 'digit' || key.type === 'point'
  if (state.status.type === 'calculation-error') {
    return startsNumber ? pressReadyKey(initialState, key) : state
  }
  if (state.status.type === 'connection-error') {
    if (key.type === 'equals') return send(state, state.status.request)
    // A digit replaces the number that was sent instead of extending it.
    const current = startsNumber ? null : state.current
    return pressReadyKey({ ...state, current, status: { type: 'ready' } }, key)
  }
  return pressReadyKey(state, key)
}

function pressReadyKey(state: State, key: Exclude<Key, { type: 'clear' }>): State {
  const { left, current } = state

  switch (key.type) {
    case 'digit':
      return type(state, appendDigit(typedText(current), key.digit))
    case 'point': {
      const text = typedText(current)
      return type(state, text.includes('.') ? text : `${text}.`)
    }
    case 'delete':
      return current?.type === 'typed' ? type(state, deleteDigit(current.text)) : state
    case 'sign':
      return current?.type === 'result'
        ? { ...state, current: { type: 'result', value: -current.value }, finished: null }
        : type(state, toggleSign(typedText(current)))
    case 'operation': {
      if (!current) return left ? { ...state, left: { ...left, operation: key.operation } } : state
      if (left) return send(state, { ...binaryCalculation(left, current), next: key.operation })
      return {
        ...state,
        left: { operand: current, operation: key.operation },
        current: null,
        finished: null,
      }
    }
    case 'sqrt': {
      const operand = displayedOperand(state)
      return send(state, { operation: 'sqrt', operands: [toNumber(operand)] })
    }
    case 'equals':
      return left && current ? send(state, binaryCalculation(left, current)) : state
  }
}

function send(state: State, request: Request): State {
  return { ...state, finished: null, status: { type: 'pending', request } }
}

function showResult(state: State, request: Request, value: number): State {
  const result: Operand = { type: 'result', value }
  const finished = { expression: describe(request), result: formatNumber(value) }
  const status: Status = { type: 'ready' }

  if (request.next) {
    return { left: { operand: result, operation: request.next }, current: null, finished, status }
  }
  // A square root replaces only the displayed number, so `9 + √16` can go on.
  const left = request.operation === 'sqrt' ? state.left : null
  return { left, current: result, finished, status }
}

function type(state: State, text: string): State {
  return { ...state, current: { type: 'typed', text }, finished: null }
}

function typedText(operand: Operand | null): string {
  return operand?.type === 'typed' ? operand.text : '0'
}

function appendDigit(text: string, digit: string): string {
  if (text === '0') return digit
  if (text === '-0') return `-${digit}`
  const significant = text.replace(/[-.]/g, '').replace(/^0+/, '')
  return significant.length < MAX_DIGITS ? text + digit : text
}

function deleteDigit(text: string): string {
  const shorter = text.slice(0, -1)
  return shorter === '' || shorter === '-' || shorter === '-0' ? '0' : shorter
}

function toggleSign(text: string): string {
  return text.startsWith('-') ? text.slice(1) : `-${text}`
}

function binaryCalculation(left: NonNullable<State['left']>, right: Operand): Calculation {
  return { operation: left.operation, operands: [toNumber(left.operand), toNumber(right)] }
}

function toNumber(operand: Operand): number {
  return operand.type === 'result' ? operand.value : Number(operand.text)
}

function displayedOperand({ left, current }: State): Operand {
  return current ?? left?.operand ?? zero
}

/** The text of the number on the display. */
export function displayText(state: State): string {
  const operand = displayedOperand(state)
  return operand.type === 'result' ? formatNumber(operand.value) : operand.text
}

/** The text above the number: a pending calculation, or the one just finished. */
export function expressionText({ left, finished }: State): string {
  if (left) return describeLeft(toNumber(left.operand), left.operation)
  return finished ? `${finished.expression} =` : ''
}

function describe({ operation, operands }: Calculation): string {
  const [first = 0, second = 0] = operands
  if (operation === 'sqrt') return `√${formatNumber(first)}`
  return `${describeLeft(first, operation)} ${formatNumber(second)}`
}

function describeLeft(value: number, operation: BinaryOperation): string {
  const number = formatNumber(value)
  // Without parentheses, -2 ^ 2 reads as -(2 ^ 2).
  const base = operation === 'power' && value < 0 ? `(${number})` : number
  return `${base} ${operationSymbols[operation]}`
}
