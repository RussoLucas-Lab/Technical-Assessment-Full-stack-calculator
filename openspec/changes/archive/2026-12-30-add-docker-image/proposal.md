# Proposal: Docker image

## Why

The assessment asks for a Dockerfile that runs the frontend and backend together. It also gives the reviewers a way to try the app without installing Go or Node.

## What Changes

- A multi-stage `Dockerfile` that builds both layers into one image.
- The Go server also serves the built frontend.
- A CI job that builds the image and checks that the container answers.

Out of scope: publishing the image, Docker Compose, TLS and deployment to a host.

Depends on the `calculation-api` and `calculator-ui` capabilities. The reason for one image is in [decisions.md](/docs/decisions.md).

## Capabilities

### New Capabilities

- `container-runtime`: running the whole application from one container.

### Modified Capabilities

None. The API contract does not change; serving the frontend is part of the new capability.

## Impact

New `Dockerfile` and `.dockerignore`, static file serving in `backend/`, and a Docker job in `.github/workflows/ci.yml`.
