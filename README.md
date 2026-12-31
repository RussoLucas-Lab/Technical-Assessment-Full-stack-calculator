# Full-stack calculator

A calculator with a React (TypeScript) frontend and a Go REST API, built as a technical assessment. It adds, subtracts, multiplies, divides, raises to a power, takes square roots and computes percentages.

**Status:** the API, the frontend and the Docker image work; version 1.0.0 is not released yet. [roadmap.md](roadmap.md) has the phases.

## Run it

### Docker

Needs only Docker. From the root of the repository:

```bash
docker build -t calculator .
docker run --rm -p 8080:8080 calculator
```

Then open http://localhost:8080. The page and the API share that port. To use another one, change the first number, as in `-p 3000:8080`. Press Ctrl+C to stop.

### Backend

Needs Go 1.26 or later. This starts the API on port 8080; set `PORT` to use another one. With `STATIC_DIR` set to a built frontend, such as `../frontend/dist`, the server also serves the page.

```bash
cd backend
go run ./cmd/server
```

Run the tests with coverage, from `backend/`:

```bash
go vet ./...
go test -cover ./...
```

CI also runs them with the race detector, which needs a C compiler, and attaches an HTML coverage report to each run.

### Frontend

Needs Node.js 22.22.2 or later in the 22 line, or 24.15 or later. Start the backend first, on port 8080, because every result comes from the API. Then open the address that Vite prints:

```bash
cd frontend
npm ci
npm run dev
```

Run the checks from `frontend/`:

```bash
npm run lint
npm run typecheck
npm run coverage
npm run build
```

The keyboard works too: digits, `.`, `+`, `-`, `*`, `/`, `^` and `%`, Enter or `=` for the result, Backspace to delete a digit and Escape to clear.

## API

One endpoint runs all seven operations:

```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"percentage","operands":[10,200]}'
```

```json
{"operation":"percentage","operands":[10,200],"result":20}
```

[docs/api.md](docs/api.md) has an example of each operation and every error code.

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

## Assumptions

- Percentage is not defined in the brief. Here it means X percent of Y: 10 and 200 give 20.
- Operations run from left to right, so `2 + 3 × 4` gives 20, as on a basic pocket calculator.
- The brief lists the Dockerfile both as a requirement and as optional. It is treated as required.
- History, themes and expression parsing are out of scope, because the brief puts correctness and clarity ahead of extra features.

[docs/decisions.md](docs/decisions.md) explains the main design decisions and the alternatives.

## How it was built

An AI assistant wrote code from specifications reviewed beforehand, using [OpenSpec](https://github.com/Fission-AI/OpenSpec). The specs are in [openspec/](openspec/) and the prompts in [docs/prompts.md](docs/prompts.md). A calculator does not need this much process; it is here to show how the work was directed and checked.
