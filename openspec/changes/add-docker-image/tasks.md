# Tasks

## 1. Static files

- [x] 1.1 Serve `STATIC_DIR` from the Go server and verify tests cover the index page, an asset, a missing asset, an unknown `/api/` path and an unset `STATIC_DIR`

## 2. Image

- [x] 2.1 Write the `Dockerfile` and `.dockerignore` and verify the container serves the page and all seven operations
- [x] 2.2 Add the unprivileged user and health check, and verify the user ID, the `healthy` status and exit code 0 on `docker stop`
- [x] 2.3 Add the Docker commands to `README.md` and verify them from a fresh clone

## 3. Continuous integration

- [x] 3.1 Add a job that builds the image, starts it and requests the page and one calculation, and verify it passes on the pull request

## Workflow follow-up

- After review, archive the change and update `roadmap.md`.
