// Holds the parser to go-beancount's fixtures: on every file of test/corpus
// the lines with error nodes must be the lines go-beancount's parser reports
// syntax errors on (test/corpus/verdicts.json, see scripts/corpus).
//
// Files that do not agree yet are listed in corpus-known-failures.list. A
// listed file that agrees fails the suite until it is taken off the list.
// UPDATE_KNOWN_FAILURES=1 rewrites the list from the current results.

import * as fs from "node:fs"
import * as path from "node:path"
import {fileURLToPath} from "node:url"
import {suite} from "uvu"
import * as assert from "uvu/assert"
import {parser} from "../dist/index.js"

let testDir = path.dirname(fileURLToPath(import.meta.url))
let corpusDir = path.join(testDir, "corpus")
let knownFile = path.join(testDir, "corpus-known-failures.list")

let {files} = JSON.parse(fs.readFileSync(path.join(corpusDir, "verdicts.json"), "utf8"))
let known = new Set(fs.readFileSync(knownFile, "utf8").split("\n").filter(l => l && !l.startsWith("#")))

function errorLines(src) {
  let lines = new Set()
  parser.parse(src).iterate({
    enter(node) {
      if (node.type.isError) lines.add(src.slice(0, node.from).split("\n").length)
    }
  })
  return [...lines].sort((a, b) => a - b)
}

let failing = []
let test = suite("corpus")

for (let [name, expected] of Object.entries(files)) {
  let actual = errorLines(fs.readFileSync(path.join(corpusDir, name), "utf8"))
  let agrees = actual.join() == expected.join()
  if (!agrees) failing.push(name)
  if (process.env.UPDATE_KNOWN_FAILURES) continue
  test(name, () => {
    if (known.has(name))
      assert.ok(!agrees, "agrees with go-beancount now: take it off corpus-known-failures.list")
    else
      assert.equal(actual, expected, `error lines, expected go-beancount's`)
  })
}

if (process.env.UPDATE_KNOWN_FAILURES) {
  let header = fs.readFileSync(knownFile, "utf8").split("\n").filter(l => l.startsWith("#"))
  fs.writeFileSync(knownFile, [...header, ...failing].join("\n") + "\n")
  console.log(`corpus: ${failing.length}/${Object.keys(files).length} files listed as known failures`)
} else {
  test.run()
}
