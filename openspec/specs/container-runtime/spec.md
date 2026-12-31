# container-runtime Specification

## Purpose

Lets anyone with Docker build and run the complete calculator, frontend and API, with one image and one port.

## Requirements

### Requirement: Single container
The image SHALL serve the frontend and the API on the same port, 8080 by default, with no other service running.

#### Scenario: Open the app
- **WHEN** a user runs `docker build -t calculator .` and `docker run --rm -p 8080:8080 calculator`
- **THEN** `http://localhost:8080/` returns the calculator page

#### Scenario: Call the API in the container
- **WHEN** a client posts `{"operation":"add","operands":[2,3]}` to `http://localhost:8080/api/v1/calculate`
- **THEN** the response has status 200 and result `5`

### Requirement: Frontend and API paths do not mix
The server SHALL answer paths under `/api/` only from the API, and SHALL answer 404 for a frontend file that does not exist.

#### Scenario: Unknown API path in the container
- **WHEN** a client requests `/api/v1/unknown`
- **THEN** the response is the JSON 404 error, not the calculator page

#### Scenario: Missing asset
- **WHEN** a client requests `/assets/missing.js`
- **THEN** the response has status 404

### Requirement: Unprivileged process
The container SHALL run the server as a user other than root.

#### Scenario: Check the user
- **WHEN** an operator inspects the running container's process
- **THEN** its user ID is not 0

### Requirement: Container health
The image SHALL declare a health check that uses the API health endpoint.

#### Scenario: Healthy container
- **WHEN** the container has been running for a few seconds
- **THEN** `docker inspect` reports its health status as `healthy`

### Requirement: Clean stop
The server SHALL finish requests in progress and exit with code 0 when the container is stopped.

#### Scenario: Docker stop
- **WHEN** an operator runs `docker stop` on the container
- **THEN** it exits with code 0 within 10 seconds
