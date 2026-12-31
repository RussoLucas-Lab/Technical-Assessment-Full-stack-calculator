# Tasks

## 1. Setup

- [x] 1.1 Create the Vite React TypeScript app in `frontend/` with strict type checking, ESLint and Vitest, and verify `npm run build`, `npm run lint` and `npm test` succeed

## 2. Calculator logic

- [x] 2.1 Implement `format.ts` and verify tests cover the result formatting scenarios
- [x] 2.2 Implement the reducer in `state.ts` and verify tests cover entry rules, operator changes, chaining, errors and recovery
- [x] 2.3 Implement `api/calculate.ts` and verify tests with a stubbed `fetch` cover success, API errors, network failure and a non-JSON response

## 3. Interface

- [x] 3.1 Build the display and keypad and verify Testing Library tests run each operation by clicking keys
- [x] 3.2 Add keyboard input, accessible names and live announcements, and verify with tests that query by role and type on the keyboard
- [x] 3.3 Style the layout and verify with screenshots at 320, 768 and 1280 px that nothing overflows
- [x] 3.4 Add the `/api` proxy and verify all seven operations and a division by zero in a browser against the running backend

## 4. Continuous integration

- [x] 4.1 Add a frontend job that runs lint, type check, tests with coverage and build, uploads the coverage report, and passes on the pull request
- [x] 4.2 Add the frontend commands to `README.md` and verify they work from a fresh clone

## Workflow follow-up

- After review, archive the change and update `roadmap.md`.
