FROM node:22-alpine3.24 AS frontend
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.26-alpine3.24 AS backend
WORKDIR /src
# The module has no dependencies, so there is no download step to cache.
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /server ./cmd/server

FROM alpine:3.24
COPY --from=backend /server /usr/local/bin/server
COPY --from=frontend /src/dist /srv/static
ENV STATIC_DIR=/srv/static
EXPOSE 8080
USER 65534:65534
# The start interval makes the first check run after a second, not after 30.
HEALTHCHECK --start-period=5s --start-interval=1s --interval=30s --timeout=3s \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT:-8080}/api/v1/health" || exit 1
ENTRYPOINT ["server"]
