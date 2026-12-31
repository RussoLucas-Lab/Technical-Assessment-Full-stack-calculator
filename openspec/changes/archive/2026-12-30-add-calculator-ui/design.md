# Design: calculator UI

## Context

Needs the API contract from `add-calculation-api`. See [proposal.md](proposal.md) for the motivation.

## Goals / Non-Goals

**Goals:**

- Test the calculator's behavior without a browser or a network.

**Non-Goals:**

- A state library, a router or a component library. There is one screen.

## Decisions

### Files

- `frontend/src/calculator/state.ts`: a pure reducer for keys, results and errors.
- `frontend/src/calculator/format.ts`: rounding and scientific notation.
- `frontend/src/calculator/keys.ts`: the calculator's keys, their symbols and the keyboard mapping.
- `frontend/src/calculator/messages.ts`: the text for each error.
- `frontend/src/api/calculate.ts`: the `fetch` call and the error types.
- `frontend/src/components/`: display, keypad and the container that connects them.

A reducer fits because each key press depends on the current state (typing the first number, waiting for the second, showing a result, showing an error). Several `useState` calls would allow combinations that make no sense, such as an error and a pending request.

### Arithmetic stays on the server

The frontend never computes a result, even for `2 + 3`. The brief asks the frontend to consume the API, and a second implementation could disagree with the first.

### Fifteen significant digits

A double preserves any decimal number of up to 15 significant digits, so rounding there removes noise such as `0.30000000000000004` and leaves typed values unchanged. Results of `1e15` and above, or below `1e-6`, use scientific notation.

### Vite proxy in development

Vite forwards `/api` to `localhost:8080`. The browser sees one origin in development and in the container, so the API needs no CORS code.

### Messages by error code

The UI maps API codes to its own text and uses the API's `message` for a code it does not know.

### Two kinds of error

An answer such as `division_by_zero` ends the calculation: the next digit starts a new one. When no usable answer arrives, the state keeps the request, and equals sends the same one again, including an operation that was chained after it. A server error (status 500) counts as the second kind, because the numbers are not the problem.

### Ten-second limit

Keys are ignored while a request is in progress, so a server that never answers would block the calculator. After 10 seconds the request is abandoned and shown as a connection error.

### Enter and focus

Enter means equals, except on a key that has keyboard focus, where it presses that key as on any button. Clicking a key with the mouse does not focus it; otherwise, clicking `5` and typing `+3` and Enter would press `5` again.

### What screen readers hear

A status region announces the finished calculation, such as `6 × 7 = 42`, and an alert region announces errors. Typed digits are not announced, because screen readers already read typed characters and pressed buttons.

### TypeScript 6

typescript-eslint 8.79 supports TypeScript below 6.1, so the project stays on 6.0 although 7.1 is available.

### Visual values

CSS custom properties at the top of `frontend/src/styles.css`, with no component library.

| Element | Value |
| --- | --- |
| Page and panel | `#D2D2D7` page, white panel, 28 px radius, no shadow |
| Number keys | `#EBEBED` fill, `#1D1D1F` text, fully rounded |
| Operation keys | `#EBEBED` fill, `#0066CC` text |
| Equals and the chosen operation | `#0071E3` fill, white text |
| Errors | `#B64400`, with an icon and a sentence |
| Font | `system-ui`; 56 px for the number, reduced to fit |
| Keys | 72 px high, 56 px on small screens, never under 44 px |
| Focus | 2 px `#0071E3` ring, 2 px away from the key |

## Risks / Trade-offs

- [Every operation waits for the network, including chained ones] → One small request per operation; the UI shows progress and blocks input meanwhile.
- [People may expect `10 %` to mean 0.1, as on phone calculators] → The key is labelled `% of` and the expression line shows `10 % of`.
- [Left-to-right chaining gives 20 for `2 + 3 * 4`] → Same as a basic pocket calculator; stated in the README.
