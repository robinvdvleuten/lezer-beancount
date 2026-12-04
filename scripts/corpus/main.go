// Command corpus copies go-beancount's ledger fixtures into a directory and
// writes verdicts.json next to them: for each file, the lines go-beancount's
// parser reports syntax errors on. go-beancount's parity suites hold that
// parser to Beancount's own, so the verdicts stand in for bean-check's
// syntax errors without needing Python or Go where the tests run.
//
// The go-beancount version is the one go.mod pins. To update the corpus:
//
//	go get github.com/robinvdvleuten/beancount@<commit>
//	go run . ../../test/corpus
package main

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io/fs"
	"maps"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/robinvdvleuten/beancount/parser"
)

const module = "github.com/robinvdvleuten/beancount"

// sources are the fixture directories, relative to the module, whose
// .beancount files are copied. Subdirectories are left out: they hold the
// targets of include directives, which the fixtures above them exercise.
var sources = []string{
	"testdata/compliance",
	"testdata/compliance/format",
	"testdata/compliance/query",
}

// fuzzSources hold `go test fuzz v1` seed files of one []byte each.
var fuzzSources = []string{
	"parser/testdata/fuzz/FuzzParser",
	"parser/testdata/fuzz/FuzzLexer",
}

func main() {
	if len(os.Args) != 2 {
		fmt.Fprintln(os.Stderr, "usage: go run . <output dir>")
		os.Exit(2)
	}
	if err := run(os.Args[1]); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(out string) error {
	dir, version, err := moduleDir()
	if err != nil {
		return err
	}
	if err := os.RemoveAll(out); err != nil {
		return err
	}

	files := map[string][]byte{}
	for _, src := range sources {
		paths, err := filepath.Glob(filepath.Join(dir, src, "*.beancount"))
		if err != nil {
			return err
		}
		for _, p := range paths {
			data, err := os.ReadFile(p)
			if err != nil {
				return err
			}
			files[strings.TrimPrefix(filepath.ToSlash(filepath.Join(src, filepath.Base(p))), "testdata/")] = data
		}
	}
	for _, src := range fuzzSources {
		err := fs.WalkDir(os.DirFS(filepath.Join(dir, src)), ".", func(name string, d fs.DirEntry, err error) error {
			if err != nil || d.IsDir() {
				return err
			}
			data, err := readSeed(filepath.Join(dir, src, name))
			if err != nil {
				return fmt.Errorf("%s/%s: %w", src, name, err)
			}
			// The tests read the corpus as text, and a seed that is not
			// UTF-8 would not reach the parser as go-beancount sees it.
			if !utf8.Valid(data) {
				return nil
			}
			files["fuzz/"+filepath.Base(src)+"/"+name+".beancount"] = data
			return nil
		})
		if err != nil {
			return err
		}
	}

	var verdicts bytes.Buffer
	fmt.Fprintf(&verdicts, "{\n  \"module\": %q,\n  \"files\": {", module+"@"+version)
	for i, name := range slices.Sorted(maps.Keys(files)) {
		data := files[name]
		target := filepath.Join(out, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		if err := os.WriteFile(target, data, 0o644); err != nil {
			return err
		}
		lines, err := errorLines(data)
		if err != nil {
			return fmt.Errorf("%s: %w", name, err)
		}
		if i > 0 {
			verdicts.WriteByte(',')
		}
		fmt.Fprintf(&verdicts, "\n    %q: [%s]", name, joinInts(lines))
	}
	verdicts.WriteString("\n  }\n}\n")
	return os.WriteFile(filepath.Join(out, "verdicts.json"), verdicts.Bytes(), 0o644)
}

// errorLines returns the sorted, distinct lines go-beancount's parser
// reports syntax errors on.
func errorLines(data []byte) ([]int, error) {
	_, err := parser.ParseBytes(context.Background(), data)
	if err == nil {
		return nil, nil
	}
	var perrs parser.ParseErrors
	if !errors.As(err, &perrs) {
		return nil, err
	}
	var lines []int
	for _, e := range perrs {
		lines = append(lines, e.Pos.Line)
	}
	slices.Sort(lines)
	return slices.Compact(lines), nil
}

func readSeed(path string) ([]byte, error) {
	raw, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	header, body, ok := strings.Cut(string(raw), "\n")
	body = strings.TrimSpace(body)
	if !ok || header != "go test fuzz v1" || !strings.HasPrefix(body, "[]byte(") || !strings.HasSuffix(body, ")") {
		return nil, errors.New("not a one-[]byte go fuzz seed")
	}
	s, err := strconv.Unquote(body[len("[]byte(") : len(body)-1])
	return []byte(s), err
}

func moduleDir() (dir, version string, err error) {
	cmd := exec.Command("go", "list", "-m", "-f", "{{.Dir}} {{.Version}}", module)
	cmd.Stderr = os.Stderr
	out, err := cmd.Output()
	if err != nil {
		return "", "", err
	}
	dir, version, _ = strings.Cut(strings.TrimSpace(string(out)), " ")
	return dir, version, nil
}

func joinInts(ns []int) string {
	s := make([]string, len(ns))
	for i, n := range ns {
		s[i] = strconv.Itoa(n)
	}
	return strings.Join(s, ", ")
}
