# Proposal: calculation API

## Why

The frontend needs a backend that does the arithmetic. The assessment asks for a REST API with seven operations, input validation and JSON responses, and nothing exists yet.

## What Changes

- A Go module in `backend/` with a calculator package and an HTTP server.
- `POST /api/v1/calculate`, which runs addition, subtraction, multiplication, division, exponentiation, square root or percentage.
- JSON errors with a stable code for invalid input and for operations with no finite real result.
- `GET /api/v1/health`, used later by the container health check.
- Backend tests and coverage in CI.

Out of scope: chained expressions (`2 + 3 * 4`), calculation history, authentication, rate limiting and arbitrary precision.

The reasons for the standard library, the single endpoint, `float64` and the percentage definition are in [decisions.md](/docs/decisions.md).

## Capabilities

### New Capabilities

- `calculation-api`: running one arithmetic operation over HTTP, with its validation and error contract.

### Modified Capabilities

None.

## Impact

New code in `backend/`, a backend job in `.github/workflows/ci.yml`, and examples checked in `docs/api.md`. No third-party Go dependencies.
