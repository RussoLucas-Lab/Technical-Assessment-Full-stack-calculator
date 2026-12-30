# API

The contract is the [calculation-api spec](../openspec/changes/add-calculation-api/specs/calculation-api/spec.md). This page shows how to use it. The examples assume the server runs on port 8080 (see the [README](../README.md#run-it)).

## Run an operation

`POST /api/v1/calculate` takes the operation and its operands:

```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"add","operands":[2,3]}'
```

```json
{"operation":"add","operands":[2,3],"result":5}
```

| Operation | Computes | Request body | `result` |
| --- | --- | --- | --- |
| `add` | a + b | `{"operation":"add","operands":[2,3]}` | `5` |
| `subtract` | a - b | `{"operation":"subtract","operands":[2,5]}` | `-3` |
| `multiply` | a × b | `{"operation":"multiply","operands":[4,2.5]}` | `10` |
| `divide` | a / b | `{"operation":"divide","operands":[10,4]}` | `2.5` |
| `power` | a to the power of b | `{"operation":"power","operands":[2,10]}` | `1024` |
| `sqrt` | square root of a | `{"operation":"sqrt","operands":[9]}` | `3` |
| `percentage` | a percent of b | `{"operation":"percentage","operands":[10,200]}` | `20` |

Numbers are IEEE 754 doubles and results are not rounded, so `add` with `[0.1, 0.2]` returns `0.30000000000000004`. Round before displaying a result ([decisions.md](decisions.md#float64-rounded-only-for-display)). `power` with `[0, 0]` returns `1`, as IEEE 754 defines it. A result too close to zero for a double is returned as `0`.

## Errors

Every error has the same shape. Programs should read `code`; the text of `message` can change.

```json
{"error":{"code":"division_by_zero","message":"Division by zero has no result."}}
```

Status 400 means the request is wrong. Status 422 means the request is fine but the operation has no finite real result.

| Status | Code | Example that causes it |
| --- | --- | --- |
| 400 | `invalid_request` | `{"operation":"add","operands":["2",3]}` |
| 400 | `unknown_operation` | `{"operation":"modulo","operands":[5,3]}` |
| 400 | `invalid_operand_count` | `{"operation":"sqrt","operands":[9,4]}` |
| 404 | `not_found` | `GET /api/v1/unknown` |
| 405 | `method_not_allowed` | `GET /api/v1/calculate` |
| 413 | `request_too_large` | A body larger than 1 KiB |
| 422 | `division_by_zero` | `{"operation":"divide","operands":[1,0]}` |
| 422 | `undefined_result` | `{"operation":"sqrt","operands":[-1]}` |
| 422 | `result_out_of_range` | `{"operation":"power","operands":[10,400]}` |
| 500 | `internal_error` | A defect in the server; no request is known to cause it |

`invalid_request` also covers malformed JSON, `null` operands, numbers outside the double range, unknown fields and more than one JSON value.

## Health

`GET /api/v1/health` returns status 200 and `{"status":"ok"}` while the server can answer requests.
