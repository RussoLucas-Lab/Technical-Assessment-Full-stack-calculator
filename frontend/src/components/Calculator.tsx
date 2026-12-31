import { useEffect, useReducer } from 'react'
import { calculate, ConnectionError } from '../api/calculate'
import { keyFromKeyboard } from '../calculator/keys'
import { messageFor } from '../calculator/messages'
import { initialState, reducer } from '../calculator/state'
import { Display } from './Display'
import { Keypad } from './Keypad'

export function Calculator() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const { left, status } = state

  useEffect(() => {
    if (status.type !== 'pending') return

    const { operation, operands } = status.request
    const controller = new AbortController()
    calculate({ operation, operands }, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) dispatch({ type: 'succeeded', result })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        dispatch({
          type: 'failed',
          message: messageFor(error),
          retryable: error instanceof ConnectionError,
        })
      },
    )
    return () => controller.abort()
  }, [status])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      // Enter on a focused key presses that key, as on any button.
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return

      const key = keyFromKeyboard(event.key)
      if (!key) return
      event.preventDefault()
      dispatch({ type: 'key', key })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <main className="calculator">
      <h1 className="visually-hidden">Calculator</h1>
      <Display state={state} />
      <Keypad
        chosenOperation={left?.operation}
        busy={status.type === 'pending'}
        onPress={(key) => dispatch({ type: 'key', key })}
      />
    </main>
  )
}
