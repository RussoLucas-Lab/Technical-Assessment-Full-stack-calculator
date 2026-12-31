package main

import (
	"fmt"
	"io/fs"
	"net/http"
	"os"
	"path"
)

// withStatic serves the built frontend in dir next to the API. Without a
// directory it returns the API alone.
func withStatic(api http.Handler, dir string) (http.Handler, error) {
	if dir == "" {
		return api, nil
	}
	// Failing at startup beats answering 404 to every page request.
	if _, err := os.Stat(path.Join(dir, "index.html")); err != nil {
		return nil, fmt.Errorf("static directory: %w", err)
	}
	mux := http.NewServeMux()
	mux.Handle("/api/", api)
	mux.Handle("/", http.FileServerFS(noListing{os.DirFS(dir)}))
	return mux, nil
}

// noListing hides directories that have no index.html, which the file server
// would otherwise answer with a list of their contents.
type noListing struct{ fs.FS }

func (files noListing) Open(name string) (fs.File, error) {
	info, err := fs.Stat(files.FS, name)
	if err != nil {
		return nil, err
	}
	if info.IsDir() {
		if _, err := fs.Stat(files.FS, path.Join(name, "index.html")); err != nil {
			return nil, err
		}
	}
	return files.FS.Open(name)
}
