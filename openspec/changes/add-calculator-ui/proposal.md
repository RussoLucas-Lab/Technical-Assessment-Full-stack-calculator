# Proposal: calculator UI

## Why

The assessment asks for a React interface that is easy to use, validates input, shows errors and works on a phone. The API from `add-calculation-api` has no user interface.

## What Changes

- A React and TypeScript app in `frontend/` with a calculator keypad.
- All seven operations, each computed by the API.
- Input rules that stop malformed numbers, plus readable messages for API and network errors.
- Keyboard input, screen reader announcements and a layout that fits a 320 px screen.
- Frontend tests and coverage in CI.

Out of scope: history, memory keys, themes, operator precedence and offline use.

Depends on the `calculation-api` capability. The reasons for the keypad, the rounding and the visual style are in [decisions.md](/docs/decisions.md).

## Capabilities

### New Capabilities

- `calculator-ui`: entering a calculation in the browser and reading its result or error.

### Modified Capabilities

None.

## Impact

New code in `frontend/` and a frontend job in `.github/workflows/ci.yml`. New npm dependencies: React, Vite, Vitest, Testing Library and ESLint.
