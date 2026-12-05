# Changelog

## [1.1.1](https://github.com/robinvdvleuten/lezer-beancount/compare/v1.1.0...v1.1.1) (2026-12-05)


### Bug Fixes

* accept any capitalised account root ([8248062](https://github.com/robinvdvleuten/lezer-beancount/commit/82480629fd98db7502ced43367f556758128ca6e))
* allow a flag on a posting ([922fe23](https://github.com/robinvdvleuten/lezer-beancount/commit/922fe23923edbad2d84986b0ce338958587441c6))
* allow comment and blank lines inside indented blocks ([21276a2](https://github.com/robinvdvleuten/lezer-beancount/commit/21276a2519b78e5550947cd4aee771b77dc30e1c))
* allow keywords as metadata keys ([5d96c03](https://github.com/robinvdvleuten/lezer-beancount/commit/5d96c03edfbb5b3c692a9a448f2341db105e0354))
* build dist before tests and before publishing ([83fb409](https://github.com/robinvdvleuten/lezer-beancount/commit/83fb4092753d8e057ef21f8293860b12926635d4))
* fold a posting or metadata block into its header line ([762aeab](https://github.com/robinvdvleuten/lezer-beancount/commit/762aeab3c76101eec6eab7984b9c8c6f91fba7b2))
* highlight the merge marker in a cost spec ([f34b66f](https://github.com/robinvdvleuten/lezer-beancount/commit/f34b66fa6e42412cdb7009a4c10800ed1492b6bf))
* parse Beancount syntax as go-beancount's corpus does ([e634015](https://github.com/robinvdvleuten/lezer-beancount/commit/e634015d9f3bcde0a02bf1a3716899126bdf5684)), closes [#51](https://github.com/robinvdvleuten/lezer-beancount/issues/51)

## [1.1.0](https://github.com/robinvdvleuten/lezer-beancount/compare/v1.0.0...v1.1.0) (2025-12-05)

### Features

* add error recovery for malformed input ([2b37ab7](https://github.com/robinvdvleuten/lezer-beancount/commit/2b37ab72bf92e92ceaebf5dc3f1e3c7b089d76df))
* add folding support for transactions and metadata blocks ([3b3481e](https://github.com/robinvdvleuten/lezer-beancount/commit/3b3481e2778d78ffed70f52f247e9b2ea28c6ed1))
* add indentation support for postings and metadata ([7df2861](https://github.com/robinvdvleuten/lezer-beancount/commit/7df28612fa6ff70ce636e0f48d637056c6c8e52d))

### Bug Fixes

* add missing typing support ([620f68c](https://github.com/robinvdvleuten/lezer-beancount/commit/620f68c8109237024eed15062407ace1cf98cb3c))
* remove invalid t.indent highlight tag ([22b65ad](https://github.com/robinvdvleuten/lezer-beancount/commit/22b65adb1d148216ac21153c43ed71c1e55b3660))

## [1.0.0](https://github.com/robinvdvleuten/lezer-beancount/compare/9b35058c71b2fff6335c5c8cf8cde1a42b46569d...v1.0.0) (2025-12-02)

### Features

* move repo to github ([9b35058](https://github.com/robinvdvleuten/lezer-beancount/commit/9b35058c71b2fff6335c5c8cf8cde1a42b46569d))
