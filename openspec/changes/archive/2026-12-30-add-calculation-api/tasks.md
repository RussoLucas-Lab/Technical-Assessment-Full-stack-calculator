# Tasks

## 1. Calculator package

- [x] 1.1 Create the Go module in `backend/` and verify `go build ./...` succeeds
- [x] 1.2 Implement the seven operations in `internal/calculator` and verify table tests cover every arithmetic scenario in the spec
- [x] 1.3 Return errors for division by zero, undefined results and overflow, and verify tests check them with `errors.Is`, including `power(0, 0) = 1`

## 2. HTTP API

- [x] 2.1 Implement `POST /api/v1/calculate` in `internal/httpapi` and verify `httptest` tests cover every validation and error scenario in the spec
- [x] 2.2 Implement the health endpoint, the JSON 404 and the JSON 405, and verify their tests pass
- [x] 2.3 Implement `cmd/server` with `PORT`, timeouts and graceful shutdown, and verify a `curl` against the running server returns 5 for `add [2, 3]`
- [x] 2.4 Check every example in `docs/api.md` against the running server

## 3. Continuous integration

- [x] 3.1 Create `.github/workflows/ci.yml` with a backend job that runs `gofmt -l`, `go vet` and `go test -race -coverprofile`, uploads the coverage report, and passes on the pull request
- [x] 3.2 Add the backend commands to `README.md` and verify they work from a fresh clone

## Workflow follow-up

- After review, archive the change and update `roadmap.md`.
