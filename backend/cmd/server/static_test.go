package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/RussoLucas-Lab/Technical-Assessment-Full-stack-calculator/backend/internal/httpapi"
)

func get(handler http.Handler, path string) *httptest.ResponseRecorder {
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
	return response
}

func TestStaticFiles(t *testing.T) {
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "assets"), 0o755); err != nil {
		t.Fatal(err)
	}
	for name, content := range map[string]string{
		"index.html":    "<title>Calculator</title>",
		"assets/app.js": "console.log(1)",
	} {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	handler, err := withStatic(httpapi.NewHandler(), dir)
	if err != nil {
		t.Fatal(err)
	}

	for _, test := range []struct {
		name, path string
		status     int
		body       string
	}{
		{"index page", "/", http.StatusOK, "<title>Calculator</title>"},
		{"asset", "/assets/app.js", http.StatusOK, "console.log(1)"},
		{"missing asset", "/assets/missing.js", http.StatusNotFound, "404"},
		{"directory", "/assets/", http.StatusNotFound, "404"},
		{"API", "/api/v1/health", http.StatusOK, `{"status":"ok"}`},
		{"unknown API path", "/api/v1/unknown", http.StatusNotFound, `"code":"not_found"`},
	} {
		t.Run(test.name, func(t *testing.T) {
			response := get(handler, test.path)
			if response.Code != test.status {
				t.Errorf("status = %d, want %d", response.Code, test.status)
			}
			if body := response.Body.String(); !strings.Contains(body, test.body) {
				t.Errorf("body = %q, want it to contain %q", body, test.body)
			}
		})
	}
}

func TestWithoutStaticDirectory(t *testing.T) {
	handler, err := withStatic(httpapi.NewHandler(), "")
	if err != nil {
		t.Fatal(err)
	}
	if got := get(handler, "/").Code; got != http.StatusNotFound {
		t.Errorf("status of / = %d, want 404", got)
	}
	if got := get(handler, "/api/v1/health").Code; got != http.StatusOK {
		t.Errorf("status of health = %d, want 200", got)
	}
}

func TestStaticDirectoryWithoutIndex(t *testing.T) {
	if _, err := withStatic(httpapi.NewHandler(), t.TempDir()); err == nil {
		t.Error("withStatic accepted a directory without index.html")
	}
}
