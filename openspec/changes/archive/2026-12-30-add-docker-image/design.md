# Design: Docker image

## Context

Both layers exist and run separately after the first two changes. [decisions.md](/docs/decisions.md) explains why there is one image.

## Goals / Non-Goals

**Goals:**

- Build from a clean checkout with Docker as the only requirement.

**Non-Goals:**

- The smallest possible image.

## Decisions

### Three stages

A Node stage builds the frontend, a Go stage builds a static binary, and an Alpine stage holds the binary and the built files. Dependency manifests are copied before the sources so that a code change does not reinstall packages.

### Alpine for the final stage

It includes `wget`, which the health check needs, and a shell for debugging. A distroless image is smaller but would need a health check command inside the Go binary.

### Serve files from a directory

The server reads the frontend from the directory in `STATIC_DIR` and serves only the API when it is unset. `go:embed` would give a single binary, but the backend would then not compile until the frontend had been built, which breaks `go test` on a fresh clone.

## Risks / Trade-offs

- [Alpine packages need security updates] → The final stage pins a supported Alpine version and installs no extra packages.
