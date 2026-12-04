import {test} from "uvu"
import * as assert from "uvu/assert"
import {highlightTree, tagHighlighter, tags as t} from "@lezer/highlight"
import {LRLanguage, foldable, getIndentation} from "@codemirror/language"
import {EditorState} from "@codemirror/state"
import {parser} from "../dist/index.js"

const language = LRLanguage.define({parser})
const editor = doc => EditorState.create({doc, extensions: [language]})

const highlighter = tagHighlighter([
  [t.lineComment, "comment"], [t.string, "string"], [t.number, "number"], [t.literal, "literal"],
  [t.bool, "bool"], [t.variableName, "account"], [t.unit, "unit"], [t.modifier, "modifier"],
  [t.tagName, "tag"], [t.link, "link"], [t.keyword, "keyword"], [t.propertyName, "property"],
  [t.arithmeticOperator, "arith"], [t.special(t.operator), "special"], [t.operator, "operator"],
  [t.brace, "brace"], [t.paren, "paren"], [t.separator, "separator"], [t.punctuation, "punctuation"],
  [t.heading, "heading"],
].map(([tag, cls]) => ({tag, class: cls})))

function highlight(doc) {
  let spans = []
  highlightTree(parser.parse(doc), highlighter, (from, to, cls) => spans.push(`${doc.slice(from, to)}:${cls}`))
  return spans
}

test("every directive keyword is highlighted as a keyword", () => {
  let doc = `option "title" "x"
include "a.beancount"
plugin "p"
pushtag #trip
poptag #trip
pushmeta key: "x"
popmeta key:
2024-01-01 open Assets:A
2024-01-01 close Assets:A
2024-01-01 balance Assets:A 1 USD
2024-01-01 pad Assets:A Equity:B
2024-01-01 note Assets:A "x"
2024-01-01 document Assets:A "x"
2024-01-01 event "x" "y"
2024-01-01 price USD 1 EUR
2024-01-01 commodity USD
2024-01-01 query "x" "y"
2024-01-01 custom "x"
`
  let highlighted = highlight(doc).filter(s => s.endsWith(":keyword")).map(s => s.slice(0, -8)).sort()
  let keywords = parser.nodeSet.types.map(type => type.name).filter(name => /^[a-z]+$/.test(name)).sort()
  assert.equal(highlighted, keywords)
})

test("a transaction is highlighted by token kind", () => {
  let doc = `* Heading
2024-01-01 * "Payee" #tag ^link
  Assets:Cash -1,000.50 USD {10 # 5 USD} @@ (1 + 2) EUR ; note
  key: TRUE
  Assets:Stock 1 HOOL {*} @ 2 USD
2024-01-01 txn
2024-01-01 balance Assets:Cash 1 ~ 0.01 USD`
  assert.equal(highlight(doc), [
    "* Heading:heading",
    "2024-01-01:literal", "*:modifier", "\"Payee\":string", "#tag:tag", "^link:link",
    "Assets:Cash:account", "-1,000.50:number", "USD:unit", "{:brace", "10:number", "#:special",
    "5:number", "USD:unit", "}:brace", "@@:operator", "(:paren", "1:number", "+:arith",
    "2:number", "):paren", "EUR:unit", "; note:comment",
    "key:property", "::punctuation", "TRUE:bool",
    "Assets:Stock:account", "1:number", "HOOL:unit", "{:brace", "*:special", "}:brace", "@:operator",
    "2:number", "USD:unit",
    "2024-01-01:literal", "txn:modifier",
    "2024-01-01:literal", "balance:keyword", "Assets:Cash:account", "1:number", "~:operator",
    "0.01:number", "USD:unit",
  ])
})

function foldedText(doc, lineNumber) {
  let state = editor(doc), line = state.doc.line(lineNumber)
  let range = foldable(state, line.from, line.to)
  return range && doc.slice(range.from, range.to)
}

test("a transaction folds its postings into the header line", () => {
  let doc = `2024-01-01 * "Test"\n  Assets:Bank 100 USD\n  Expenses:Food\n2024-01-02 * "Next"`
  assert.is(foldedText(doc, 1), "\n  Assets:Bank 100 USD\n  Expenses:Food")
  assert.is(foldedText(doc, 2), null)
})

test("a directive folds its metadata into the header line", () => {
  let doc = `2024-01-01 open Assets:Bank USD\n  name: "Test Account"`
  assert.is(foldedText(doc, 1), `\n  name: "Test Account"`)
})

test("comment lines above the first indented line fold with it", () => {
  let doc = `2024-01-01 * "Test"\n  ; why\n  Assets:Bank 100 USD`
  assert.is(foldedText(doc, 1), "\n  ; why\n  Assets:Bank 100 USD")
})

function indentOfNewLineAfter(doc, lineNumber) {
  let pos = editor(doc).doc.line(lineNumber).to
  return getIndentation(editor(doc.slice(0, pos) + "\n" + doc.slice(pos)), pos + 1)
}

test("a new line inside a dated directive is indented one unit", () => {
  let transaction = `2024-01-01 * "Test"\n  Assets:Bank 100 USD\n  Expenses:Food`
  assert.is(indentOfNewLineAfter(transaction, 1), 2)
  assert.is(indentOfNewLineAfter(transaction, 2), 2)
  assert.is(indentOfNewLineAfter(`2024-01-01 open Assets:Bank USD\n  name: "x"`, 1), 2)
})

test("a new line between top-level entries is not indented", () => {
  assert.is(indentOfNewLineAfter(`option "title" "x"\ninclude "a.beancount"`, 1), 0)
})

test.run()
