# lezer-beancount

This is a Beancount grammar for the [lezer](https://lezer.codemirror.net/) parser system.

[![NPM version](https://img.shields.io/npm/v/lezer-beancount.svg)](https://www.npmjs.com/package/lezer-beancount)
[![Build Status](https://github.com/robinvdvleuten/lezer-beancount/actions/workflows/build.yml/badge.svg)](https://github.com/robinvdvleuten/lezer-beancount/actions/workflows/build.yml)
[![licenses](https://licenses.dev/b/npm/lezer-beancount)](https://licenses.dev/npm/lezer-beancount)

Reference:

- https://beancount.github.io/docs/index.html
- https://beancount.github.io/docs/beancount_language_syntax.html (contains the full spec)

## Testing

Besides its own fixtures, the test suite holds the parser to the ledgers of [go-beancount](https://github.com/robinvdvleuten/beancount)'s compliance and fuzz corpora, in `test/corpus`: on each file, the parser's error nodes must sit on the lines go-beancount's parser reports syntax errors on. go-beancount checks its parser against Beancount's own. The files that differ, and why, are listed in `test/corpus-known-failures.list`.

To update the corpus to a newer go-beancount (needs Go):

```bash
cd scripts/corpus && go get github.com/robinvdvleuten/beancount@<commit> && cd ../.. && npm run sync-corpus
```

The corpus is go-beancount's, under the GPL-2.0; it is test data only and not part of the npm package.
