// Package httpapi exposes the calculator as a JSON API over HTTP.
package httpapi

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"slices"
	"strings"

	"github.com/RussoLucas-Lab/Technical-Assessment-Full-stack-calculator/backend/internal/calculator"
)

const maxBodyBytes = 1024

type calculateFunc func(calculator.Operation, []float64) (float64, error)

type calculateRequest struct {
	Operation *string `json:"operation"`
	// Pointers, because encoding/json decodes null into a float64 as 0.
	Operands []*float64 `json:"operands"`
}

type calculateResponse struct {
	Operation calculator.Operation `json:"operation"`
	Operands  []float64            `json:"operands"`
	Result    float64              `json:"result"`
}

// NewHandler returns the handler for every path under /api/.
func NewHandler() http.Handler {
	return newHandler(calculator.Calculate)
}

func newHandler(calculate calculateFunc) http.Handler {
	mux := http.NewServeMux()
	// Routes have no method: ServeMux would send other methods to the /api/
	// catch-all, which answers 404 instead of 405.
	mux.Handle("/api/v1/calculate", allowMethods(handleCalculate(calculate), http.MethodPost))
	mux.Handle("/api/v1/health", allowMethods(handleHealth, http.MethodGet, http.MethodHead))
	mux.HandleFunc("/api/", func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, errNotFound)
	})
	return mux
}

func allowMethods(next http.HandlerFunc, methods ...string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !slices.Contains(methods, r.Method) {
			w.Header().Set("Allow", strings.Join(methods, ", "))
			writeError(w, errMethodNotAllowed)
			return
		}
		next(w, r)
	})
}

func handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func handleCalculate(calculate calculateFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		op, operands, err := readRequest(w, r)
		if err != nil {
			writeError(w, err)
			return
		}
		result, err := calculate(op, operands)
		if err != nil {
			writeError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, calculateResponse{op, operands, result})
	}
}

// readRequest checks the shape of the request. The calculator checks the
// operation name and the number of operands.
func readRequest(w http.ResponseWriter, r *http.Request) (calculator.Operation, []float64, error) {
	// Reading everything first reports an oversized body as such even when its
	// beginning is already invalid.
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxBodyBytes))
	if err != nil {
		if _, ok := errors.AsType[*http.MaxBytesError](err); ok {
			return "", nil, errRequestTooLarge
		}
		return "", nil, errInvalidRequest
	}

	var req calculateRequest
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&req); err != nil {
		return "", nil, errInvalidRequest
	}
	if _, err := decoder.Token(); err != io.EOF {
		return "", nil, errInvalidRequest
	}
	if req.Operation == nil || req.Operands == nil {
		return "", nil, errInvalidRequest
	}

	operands := make([]float64, len(req.Operands))
	for i, operand := range req.Operands {
		if operand == nil {
			return "", nil, errInvalidRequest
		}
		operands[i] = *operand
	}
	return calculator.Operation(*req.Operation), operands, nil
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	body, err := json.Marshal(value)
	if err != nil {
		writeError(w, err)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if _, err := w.Write(body); err != nil {
		slog.Warn("write response", "error", err)
	}
}
