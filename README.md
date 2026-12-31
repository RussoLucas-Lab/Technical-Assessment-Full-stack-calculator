# Full-stack calculator

A calculator with a React (TypeScript) frontend and a Go REST API, built as a technical assessment. It adds, subtracts, multiplies, divides, raises to a power, takes square roots and computes percentages.

**Status:** version 1.0.0. The seven operations work in the API, in the web page and in the Docker image.

**Live demo:** https://technical-assessment-full-stack.onrender.com/. It runs on a free hosting plan that stops the server when idle, so the first request can take up to a minute.

<img src="docs/images/calculator.png" alt="The calculator showing 5 × 8 = 40" width="600">

## Setup

```bash
git clone https://github.com/RussoLucas-Lab/Technical-Assessment-Full-stack-calculator.git
cd Technical-Assessment-Full-stack-calculator
```

To run the container you need only Docker. To run the layers on your machine you need:

- Go 1.26 or later for the backend.
- Node.js 22.22.2 or later in the 22 line, or 24.15 or later, for the frontend.

The commands below are for a POSIX shell; on Windows, use Git Bash. Each block starts from the root of the repository.

## Docker

```bash
docker build -t calculator .
docker run --rm -p 8080:8080 calculator
```

Then open http://localhost:8080. The page and the API share that port. To use another one, change the first number, as in `-p 3000:8080`. Press Ctrl+C to stop.

## Backend

This starts the API on port 8080; set `PORT` to use another one.

```bash
cd backend
go run ./cmd/server
```

With `STATIC_DIR` set to a built frontend, such as `../frontend/dist`, the server also serves the page.

Run the checks:

```bash
cd backend
go vet ./...
go test ./...
```

## Frontend

Start the backend first, on port 8080, because every result comes from the API. Then, in another terminal, run this and open the address that Vite prints:

```bash
cd frontend
npm ci
npm run dev
```

Run the checks, after `npm ci` has installed the packages:

```bash
cd frontend
npm run lint
npm run typecheck
npm run test
npm run build
```

The keyboard works too: digits, `.`, `+`, `-`, `*`, `/`, `^` and `%`, Enter or `=` for the result, Backspace to delete a digit and Escape to clear.

## Coverage

Backend, statements:

| Package | Coverage |
| --- | --- |
| `internal/calculator` | 100.0% |
| `internal/httpapi` | 93.1% |
| `cmd/server` | 61.9% |
| Total | 83.6% |

`cmd/server` is lower because no test runs `main`, which reads the environment and opens the port. To reproduce these numbers:

```bash
cd backend
go test -cover ./...
go test -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
```

Frontend:

| Statements | Branches | Functions | Lines |
| --- | --- | --- | --- |
| 99.41% | 96.71% | 100% | 100% |

`src/main.tsx` and the test files are not counted. To reproduce these numbers, and to write an HTML report to `frontend/coverage/`, run this after `npm ci`:

```bash
cd frontend
npm run coverage
```

CI runs both layers on every pull request, runs the Go tests with the race detector, attaches both coverage reports to the run and checks that the Docker image answers.

## API

One endpoint, `POST /api/v1/calculate`, runs all seven operations. With the server or the container on port 8080:

```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"percentage","operands":[10,200]}'
```

```json
{"operation":"percentage","operands":[10,200],"result":20}
```

A request with no finite result answers with status 422 and an error code:

```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"divide","operands":[1,0]}'
```

```json
{"error":{"code":"division_by_zero","message":"Division by zero has no result."}}
```

`GET /api/v1/health` returns `{"status":"ok"}`. [docs/api.md](docs/api.md) has an example of each operation and every error code.

## Architecture

```mermaid
flowchart LR
  user[Browser] -->|page and /api| server[Go server]
  subgraph container[One container, port 8080]
    server --> http[httpapi: JSON, validation, status codes]
    server --> files[Built React files]
    http --> calc[calculator: seven operations]
  end
```

The arithmetic lives in its own Go package, with no knowledge of HTTP, so it can be tested without a server. The frontend checks that numbers are well formed and the backend validates everything again, because anyone can call it directly.

## Design decisions

- The backend uses only the Go standard library.
- One calculate endpoint takes the operation and an array of operands, instead of one route per operation.
- Numbers are `float64`. The API does not round them; the page rounds to 15 significant digits.
- The page is a keypad and evaluates from left to right.
- One Docker image holds the server and the built page, so there is one origin and no CORS.

[docs/decisions.md](docs/decisions.md) gives the reason and the alternative for each.

## Assumptions

- Percentage is not defined in the brief. Here it means X percent of Y: 10 and 200 give 20.
- Operations run from left to right, so `2 + 3 × 4` gives 20, as on a basic pocket calculator.
- The brief lists the Dockerfile both as a requirement and as optional. It is treated as required.
- History, themes and expression parsing are out of scope, because the brief puts correctness and clarity ahead of extra features.

## How it was built

An AI assistant wrote code from specifications reviewed beforehand, using [OpenSpec](https://github.com/Fission-AI/OpenSpec). The specs are in [openspec/](openspec/), the phases in [roadmap.md](roadmap.md) and the prompts in [docs/prompts.md](docs/prompts.md). A calculator does not need this much process; it is here to show how the work was directed and checked.
