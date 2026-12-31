// Command server runs the calculator API and, when STATIC_DIR is set, serves
// the built frontend.
package main

import (
	"cmp"
	"context"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/RussoLucas-Lab/Technical-Assessment-Full-stack-calculator/backend/internal/httpapi"
)

const shutdownTimeout = 10 * time.Second

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	listener, err := net.Listen("tcp", ":"+cmp.Or(os.Getenv("PORT"), "8080"))
	if err != nil {
		slog.Error("listen", "error", err)
		os.Exit(1)
	}
	handler, err := withStatic(httpapi.NewHandler(), os.Getenv("STATIC_DIR"))
	if err != nil {
		slog.Error("configure", "error", err)
		os.Exit(1)
	}
	slog.Info("server started", "address", listener.Addr().String())
	if err := serve(ctx, listener, handler); err != nil {
		slog.Error("server stopped", "error", err)
		os.Exit(1)
	}
}

// serve answers requests until ctx is done, then lets the ones in progress
// finish.
func serve(ctx context.Context, listener net.Listener, handler http.Handler) error {
	server := &http.Server{
		Handler:           handler,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	failed := make(chan error, 1)
	go func() { failed <- server.Serve(listener) }()

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		return err
	}
	if err := <-failed; !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}
