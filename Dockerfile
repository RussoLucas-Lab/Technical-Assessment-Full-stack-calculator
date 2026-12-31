FROM node:22-alpine3.24 AS frontend
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.26-alpine3.24 AS backend
WORKDIR /src
# The module has no dependencies to download before the sources are copied.
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /server ./cmd/server

FROM alpine:3.24
COPY --from=backend /server /usr/local/bin/server
COPY --from=frontend /src/dist /srv/static
ENV STATIC_DIR=/srv/static
EXPOSE 8080
ENTRYPOINT ["server"]
