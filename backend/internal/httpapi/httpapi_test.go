package httpapi

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/RussoLucas-Lab/Technical-Assessment-Full-stack-calculator/backend/internal/calculator"
)

func send(handler http.Handler, method, path, body string) *httptest.ResponseRecorder {
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(method, path, strings.NewReader(body)))
	return recorder
}

func checkError(t *testing.T, response *httptest.ResponseRecorder, status int, code string) {
	t.Helper()
	if response.Code != status {
		t.Errorf("status = %d, want %d", response.Code, status)
	}
	if got := response.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", got)
	}
	var body struct {
		Error struct{ Code, Message string }
	}
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatalf("body %q is not JSON: %v", response.Body, err)
	}
	if body.Error.Code != code {
		t.Errorf("code = %q, want %q", body.Error.Code, code)
	}
	if body.Error.Message == "" {
		t.Error("message is empty")
	}
}

func TestCalculate(t *testing.T) {
	tests := []struct {
		name, body, want string
	}{
		{"two operands", `{"operation":"add","operands":[2,3]}`, `{"operation":"add","operands":[2,3],"result":5}`},
		{"one operand", `{"operation":"sqrt","operands":[9]}`, `{"operation":"sqrt","operands":[9],"result":3}`},
		{"result is not rounded", `{"operation":"add","operands":[0.1,0.2]}`, `{"operation":"add","operands":[0.1,0.2],"result":0.30000000000000004}`},
		{"zero has no sign", `{"operation":"multiply","operands":[0,-5]}`, `{"operation":"multiply","operands":[0,-5],"result":0}`},
		{"trailing whitespace", `{"operation":"add","operands":[2,3]}` + "\n", `{"operation":"add","operands":[2,3],"result":5}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			response := send(NewHandler(), http.MethodPost, "/api/v1/calculate", tt.body)
			if response.Code != http.StatusOK {
				t.Errorf("status = %d, want 200", response.Code)
			}
			if got := response.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("Content-Type = %q, want application/json", got)
			}
			if got := response.Body.String(); got != tt.want {
				t.Errorf("body = %s, want %s", got, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name, body string
		status     int
		code       string
	}{
		{"empty body", ``, 400, "invalid_request"},
		{"malformed JSON", `{"operation":`, 400, "invalid_request"},
		{"not an object", `[1,2]`, 400, "invalid_request"},
		{"null body", `null`, 400, "invalid_request"},
		{"missing operation", `{"operands":[2,3]}`, 400, "invalid_request"},
		{"missing operands", `{"operation":"add"}`, 400, "invalid_request"},
		{"operand that is not a number", `{"operation":"add","operands":["2",3]}`, 400, "invalid_request"},
		{"null operand", `{"operation":"add","operands":[null,3]}`, 400, "invalid_request"},
		{"number outside the double range", `{"operation":"add","operands":[1e999,1]}`, 400, "invalid_request"},
		{"unknown field", `{"operation":"add","operands":[1,2],"round":true}`, 400, "invalid_request"},
		{"more than one JSON value", `{"operation":"add","operands":[1,2]} {}`, 400, "invalid_request"},
		{"unknown operation", `{"operation":"modulo","operands":[5,3]}`, 400, "unknown_operation"},
		{"wrong number of operands", `{"operation":"sqrt","operands":[9,4]}`, 400, "invalid_operand_count"},
		{"oversized body", `{"operation":"add","operands":[1,2]}` + strings.Repeat(" ", 2048), 413, "request_too_large"},
		{"oversized malformed body", strings.Repeat("x", 2048), 413, "request_too_large"},
		{"division by zero", `{"operation":"divide","operands":[1,0]}`, 422, "division_by_zero"},
		{"zero divided by zero", `{"operation":"divide","operands":[0,0]}`, 422, "division_by_zero"},
		{"square root of a negative number", `{"operation":"sqrt","operands":[-1]}`, 422, "undefined_result"},
		{"negative base, fractional exponent", `{"operation":"power","operands":[-8,0.5]}`, 422, "undefined_result"},
		{"zero to a negative exponent", `{"operation":"power","operands":[0,-1]}`, 422, "undefined_result"},
		{"overflow", `{"operation":"power","operands":[10,400]}`, 422, "result_out_of_range"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			response := send(NewHandler(), http.MethodPost, "/api/v1/calculate", tt.body)
			checkError(t, response, tt.status, tt.code)
		})
	}
}

func TestBodySizeLimit(t *testing.T) {
	request := `{"operation":"add","operands":[2,3]}`
	atLimit := request + strings.Repeat(" ", 1024-len(request))

	if response := send(NewHandler(), http.MethodPost, "/api/v1/calculate", atLimit); response.Code != http.StatusOK {
		t.Errorf("1024 bytes: status = %d, want 200", response.Code)
	}
	checkError(t, send(NewHandler(), http.MethodPost, "/api/v1/calculate", atLimit+" "), 413, "request_too_large")
}

func TestUnexpectedFailure(t *testing.T) {
	handler := newHandler(func(calculator.Operation, []float64) (float64, error) {
		return 0, errors.New("private detail")
	})
	response := send(handler, http.MethodPost, "/api/v1/calculate", `{"operation":"add","operands":[2,3]}`)
	checkError(t, response, 500, "internal_error")
	if strings.Contains(response.Body.String(), "private detail") {
		t.Errorf("body %s exposes the cause", response.Body)
	}
}

func TestHealth(t *testing.T) {
	response := send(NewHandler(), http.MethodGet, "/api/v1/health", "")
	if response.Code != http.StatusOK || response.Body.String() != `{"status":"ok"}` {
		t.Errorf("got %d %s", response.Code, response.Body)
	}
}

func TestUnknownPath(t *testing.T) {
	checkError(t, send(NewHandler(), http.MethodGet, "/api/v1/unknown", ""), 404, "not_found")
}

func TestWrongMethod(t *testing.T) {
	tests := []struct{ method, path, allow string }{
		{http.MethodGet, "/api/v1/calculate", "POST"},
		{http.MethodPost, "/api/v1/health", "GET, HEAD"},
	}
	for _, tt := range tests {
		t.Run(tt.method+" "+tt.path, func(t *testing.T) {
			response := send(NewHandler(), tt.method, tt.path, "")
			checkError(t, response, 405, "method_not_allowed")
			if got := response.Header().Get("Allow"); got != tt.allow {
				t.Errorf("Allow = %q, want %q", got, tt.allow)
			}
		})
	}
}
