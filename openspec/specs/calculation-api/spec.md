# calculation-api Specification

## Purpose

Runs one arithmetic operation per HTTP request and reports either its result or the reason there is none, always as JSON.

## Requirements

### Requirement: Calculate endpoint
The API SHALL accept `POST /api/v1/calculate` with a JSON object holding `operation` (string) and `operands` (array of numbers). On success it SHALL respond with status 200 and a JSON object holding `operation`, `operands` and a numeric `result`.

#### Scenario: Successful calculation
- **WHEN** a client posts `{"operation":"add","operands":[2,3]}`
- **THEN** the response has status 200, content type `application/json` and body `{"operation":"add","operands":[2,3],"result":5}`

### Requirement: Two-operand operations
The API SHALL support `add`, `subtract`, `multiply`, `divide` and `power`, each with exactly two operands. The first operand is the left-hand side, the dividend or the base.

#### Scenario: Subtraction respects order
- **WHEN** a client requests `subtract` with `[2, 5]`
- **THEN** the result is `-3`

#### Scenario: Multiplication
- **WHEN** a client requests `multiply` with `[4, 2.5]`
- **THEN** the result is `10`

#### Scenario: Division respects order
- **WHEN** a client requests `divide` with `[10, 4]`
- **THEN** the result is `2.5`

#### Scenario: Exponentiation
- **WHEN** a client requests `power` with `[2, 10]`
- **THEN** the result is `1024`

#### Scenario: Negative exponent
- **WHEN** a client requests `power` with `[2, -1]`
- **THEN** the result is `0.5`

### Requirement: Square root
The API SHALL support `sqrt` with exactly one operand and return its non-negative root.

#### Scenario: Square root of a positive number
- **WHEN** a client requests `sqrt` with `[9]`
- **THEN** the result is `3`

### Requirement: Percentage
The API SHALL support `percentage` with exactly two operands, X and Y, and return X percent of Y.

#### Scenario: Ten percent of two hundred
- **WHEN** a client requests `percentage` with `[10, 200]`
- **THEN** the result is `20`

#### Scenario: Large values with a representable result
- **WHEN** a client requests `percentage` with `[1e308, 50]`
- **THEN** the response has status 200 and the result is `5e307`

### Requirement: Floating-point results
The API SHALL compute with IEEE 754 double precision and return the result without rounding it for display. It SHALL never return negative zero.

#### Scenario: Binary floating-point result is not hidden
- **WHEN** a client requests `add` with `[0.1, 0.2]`
- **THEN** the result is `0.30000000000000004`

#### Scenario: Zero has no sign
- **WHEN** a client requests `multiply` with `[0, -5]`
- **THEN** the result is `0`

### Requirement: Error format
Every error response under `/api/` SHALL be a JSON object `{"error":{"code":"...","message":"..."}}`, where `code` is stable for programs and `message` is a sentence for people. A failure that no other code describes SHALL use status 500 and code `internal_error`, without details of its cause.

#### Scenario: Unknown API path
- **WHEN** a client requests `GET /api/v1/unknown`
- **THEN** the response has status 404 and error code `not_found`

#### Scenario: Wrong method
- **WHEN** a client requests `GET /api/v1/calculate`
- **THEN** the response has status 405, an `Allow: POST` header and error code `method_not_allowed`

#### Scenario: Unexpected failure
- **WHEN** the calculator returns an error that the HTTP layer does not know
- **THEN** the response has status 500 and error code `internal_error`

### Requirement: Request validation
The API SHALL reject a request it cannot interpret with status 400 and one of the codes `invalid_request`, `unknown_operation` or `invalid_operand_count`.

#### Scenario: Malformed JSON
- **WHEN** a client posts `{"operation":`
- **THEN** the response has status 400 and error code `invalid_request`

#### Scenario: Operand that is not a number
- **WHEN** a client posts `{"operation":"add","operands":["2",3]}`
- **THEN** the response has status 400 and error code `invalid_request`

#### Scenario: Null operand
- **WHEN** a client posts `{"operation":"add","operands":[null,3]}`
- **THEN** the response has status 400 and error code `invalid_request`

#### Scenario: Number outside the double range
- **WHEN** a client posts `{"operation":"add","operands":[1e999,1]}`
- **THEN** the response has status 400 and error code `invalid_request`

#### Scenario: Unknown field
- **WHEN** a client posts `{"operation":"add","operands":[1,2],"round":true}`
- **THEN** the response has status 400 and error code `invalid_request`

#### Scenario: More than one JSON value
- **WHEN** a client posts `{"operation":"add","operands":[1,2]} {}`
- **THEN** the response has status 400 and error code `invalid_request`

#### Scenario: Unknown operation
- **WHEN** a client requests `modulo` with `[5, 3]`
- **THEN** the response has status 400 and error code `unknown_operation`

#### Scenario: Wrong number of operands
- **WHEN** a client requests `sqrt` with `[9, 4]`
- **THEN** the response has status 400 and error code `invalid_operand_count`

### Requirement: Request size limit
The API SHALL reject a request body larger than 1 KiB.

#### Scenario: Oversized body
- **WHEN** a client posts a body of 2 KiB to the calculate endpoint
- **THEN** the response has status 413 and error code `request_too_large`

### Requirement: Operations without a finite real result
The API SHALL respond with status 422 when the request is valid but has no finite real result, using code `division_by_zero`, `undefined_result` or `result_out_of_range`.

#### Scenario: Division by zero
- **WHEN** a client requests `divide` with `[1, 0]`
- **THEN** the response has status 422 and error code `division_by_zero`

#### Scenario: Zero divided by zero
- **WHEN** a client requests `divide` with `[0, 0]`
- **THEN** the response has status 422 and error code `division_by_zero`

#### Scenario: Square root of a negative number
- **WHEN** a client requests `sqrt` with `[-1]`
- **THEN** the response has status 422 and error code `undefined_result`

#### Scenario: Negative base with a fractional exponent
- **WHEN** a client requests `power` with `[-8, 0.5]`
- **THEN** the response has status 422 and error code `undefined_result`

#### Scenario: Zero to a negative exponent
- **WHEN** a client requests `power` with `[0, -1]`
- **THEN** the response has status 422 and error code `undefined_result`

#### Scenario: Overflow
- **WHEN** a client requests `power` with `[10, 400]`
- **THEN** the response has status 422 and error code `result_out_of_range`

### Requirement: Health endpoint
The API SHALL answer `GET /api/v1/health` with status 200 while it can serve requests.

#### Scenario: Server is running
- **WHEN** a client requests `GET /api/v1/health`
- **THEN** the response has status 200 and body `{"status":"ok"}`
