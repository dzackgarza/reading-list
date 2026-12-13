[doc("Show available recipes")]
[private]
default:
    @just --list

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
