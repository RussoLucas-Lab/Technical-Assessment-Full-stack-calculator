import type { BinaryOperation } from '../api/calculate'
import { type Key, keypad, type KeypadKey } from '../calculator/keys'

interface KeypadProps {
  chosenOperation: BinaryOperation | undefined
  busy: boolean
  onPress: (key: Key) => void
}

export function Keypad({ chosenOperation, busy, onPress }: KeypadProps) {
  return (
    <div className="keypad" role="group" aria-label="Keypad">
      {keypad.map((item) => (
        <button
          key={item.label}
          type="button"
          className={classNames(item)}
          aria-label={item.name}
          aria-pressed={
            item.key.type === 'operation' ? item.key.operation === chosenOperation : undefined
          }
          // Not `disabled`, which would drop the keyboard focus on every request.
          aria-disabled={busy}
          // Keeps a clicked key from taking the focus, and with it the Enter key.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onPress(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

function classNames({ key, wide }: KeypadKey): string {
  const isNumber = key.type === 'digit' || key.type === 'point' || key.type === 'sign'
  const kind = key.type === 'equals' ? 'key-equals' : isNumber ? 'key-number' : 'key-operation'
  return `key ${kind}${wide ? ' key-wide' : ''}`
}
