package httpapi

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/RussoLucas-Lab/Technical-Assessment-Full-stack-calculator/backend/internal/calculator"
)

var (
	errInvalidRequest   = errors.New("invalid request")
	errNotFound         = errors.New("not found")
	errMethodNotAllowed = errors.New("method not allowed")
	errRequestTooLarge  = errors.New("request too large")
)

type errorBody struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

var errorResponses = []struct {
	err    error
	status int
	body   errorBody
}{
	{errInvalidRequest, http.StatusBadRequest, errorBody{"invalid_request", "The body must be one JSON object with an operation and an array of numbers called operands."}},
	{calculator.ErrUnknownOperation, http.StatusBadRequest, errorBody{"unknown_operation", "This operation does not exist."}},
	{calculator.ErrOperandCount, http.StatusBadRequest, errorBody{"invalid_operand_count", "The number of operands is wrong for this operation."}},
	{errNotFound, http.StatusNotFound, errorBody{"not_found", "This API path does not exist."}},
	{errMethodNotAllowed, http.StatusMethodNotAllowed, errorBody{"method_not_allowed", "This path does not accept this HTTP method."}},
	{errRequestTooLarge, http.StatusRequestEntityTooLarge, errorBody{"request_too_large", "The request body is larger than 1 KiB."}},
	{calculator.ErrDivisionByZero, http.StatusUnprocessableEntity, errorBody{"division_by_zero", "Division by zero has no result."}},
	{calculator.ErrUndefinedResult, http.StatusUnprocessableEntity, errorBody{"undefined_result", "This operation has no real result."}},
	{calculator.ErrOutOfRange, http.StatusUnprocessableEntity, errorBody{"result_out_of_range", "The result is too large to represent."}},
}

// writeError answers with the status and code for err. An error missing from
// the table is logged and reported without its cause.
func writeError(w http.ResponseWriter, err error) {
	for _, response := range errorResponses {
		if errors.Is(err, response.err) {
			writeJSON(w, response.status, map[string]errorBody{"error": response.body})
			return
		}
	}
	slog.Error("unexpected failure", "error", err)
	writeJSON(w, http.StatusInternalServerError, map[string]errorBody{
		"error": {"internal_error", "The server could not process the request."},
	})
}
