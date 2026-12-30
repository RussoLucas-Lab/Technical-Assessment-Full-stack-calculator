# Design: calculation API

## Context

`backend/` does not exist yet. See [proposal.md](proposal.md) for the motivation and the [README](/README.md#architecture) for where this fits.

## Goals / Non-Goals

**Goals:**

- Test the arithmetic without starting a server.
- Add an operation by touching the calculator package and its tests, not the HTTP code.

**Non-Goals:**

- A plugin system for operations. Seven entries in a map are enough.

## Decisions

### Packages

- `backend/cmd/server`: reads `PORT` (default 8080), builds the handler, sets timeouts and shuts down on SIGTERM.
- `backend/internal/calculator`: the operations. It imports nothing about HTTP or JSON.
- `backend/internal/httpapi`: decoding, validation of the JSON shape, status codes.

The calculator returns sentinel errors such as `ErrDivisionByZero`; `httpapi` maps each one to a status and a code with `errors.Is`. The alternative was to put status codes in the calculator, which would tie the arithmetic to HTTP.

### Operations in a map

`map[Operation]definition`, where a definition holds the operand count and a function. One place then checks the count, looks for NaN and infinity in the result and turns `-0` into `0`. A `switch` would repeat the count check in seven branches.

### Decode operands as `[]*float64`

`encoding/json` decodes `null` inside a `[]float64` as `0`, so `[null, 3]` would answer 3 with no error. With pointers, `null` arrives as `nil` and can be rejected.

### 400 for unreadable requests, 422 for undefined arithmetic

`1 / 0` is a well-formed request that has no answer. Separating the two lets a client tell a bug in its request from an error to show the user. Using 400 for everything would also work, but then only the code distinguishes them.

### Method check inside the handler

A catch-all `/api/` route returns JSON 404s. With it registered, `ServeMux` sends a `GET /api/v1/calculate` to the catch-all instead of answering 405, so the calculate route is registered without a method and checks it itself.

### Percentage order of evaluation

`X * Y / 100` avoids the error of dividing first in common cases, but overflows for `1e308 * 50`. When the product is infinite, the function computes `X / 100 * Y`.

## Risks / Trade-offs

- [`0.1 + 0.2` returns `0.30000000000000004` to API users] → Documented in `docs/api.md`; the UI rounds for display ([decisions.md](/docs/decisions.md)).
- [`power(0, 0)` returns 1, which some definitions leave undefined] → Follows IEEE 754 and Go's `math.Pow`; covered by a test and noted in `docs/api.md`.
