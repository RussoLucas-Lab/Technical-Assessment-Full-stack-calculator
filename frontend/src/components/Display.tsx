import type { CSSProperties } from 'react'
import { displayText, expressionText, type State } from '../calculator/state'

export function Display({ state }: { state: State }) {
  const { finished, status } = state
  const text = displayText(state)
  const failed = status.type === 'calculation-error' || status.type === 'connection-error'

  return (
    <div className="display">
      <p className="expression" data-testid="expression">
        {expressionText(state)}
      </p>
      <p
        className="number"
        data-testid="number"
        style={{ '--characters': text.length } as CSSProperties}
      >
        {text}
      </p>
      <div className="notice">
        {status.type === 'pending' && <p className="working">Calculating…</p>}
        <div role="alert">
          {failed && (
            <p className="error">
              <ErrorIcon />
              {status.message}
            </p>
          )}
        </div>
      </div>
      <p role="status" className="visually-hidden">
        {finished && `${finished.expression} = ${finished.result}`}
      </p>
    </div>
  )
}

function ErrorIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <path d="M10 5v6M10 14.5v.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
