import {lezer} from "@lezer/generator/rollup"

export default {
  input: "./src/beancount.grammar",
  output: [{
    format: "cjs",
    file: "./dist/index.cjs"
  }, {
    format: "es",
    file: "./dist/index.js"
  }],
  external(id) { return !/^[\.\/]/.test(id) && !/\.grammar$/.test(id) },
  plugins: [lezer()]
}
