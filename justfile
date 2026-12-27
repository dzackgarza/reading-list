[doc("Show available recipes")]
[private]
default:
    @just --list

[doc("Check one archive interaction in Chromium (compact_archive or late_mathjax)")]
test-archive case:
    @case {{quote(case)}} in compact_archive|late_mathjax) ;; *) echo "Unknown archive case" >&2; exit 2;; esac
    @PYTHONDONTWRITEBYTECODE=1 uvx --with playwright pytest --import-mode=importlib -q tests/reading-archive.browser.py::test_{{quote(case)}}

[private]
build:
    @npm run build

[private]
test:
    @node --test tests/reading-publication.test.mjs

[private]
test-commit:
    @ai-review-ci local-check --scope staged
    @just build

[private]
test-push:
    @ai-review-ci local-check --scope push

[private]
test-ci: build test
