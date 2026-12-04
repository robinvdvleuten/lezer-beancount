import { styleTags, tags as t } from "@lezer/highlight";
import { foldNodeProp, indentNodeProp } from "@codemirror/language";

export const beancountHighlighting = styleTags({
  LineComment: t.lineComment,

  String: t.string,
  Number: t.number,
  Date: t.literal,
  BooleanValue: t.bool,
  NullValue: t.null,

  Account: t.variableName,
  Currency: t.unit,

  TxnFlag: t.modifier,
  TxnKeyword: t.modifier,

  Tag: t.tagName,
  Link: t.link,

  Keyword: t.keyword,

  MetadataKey: t.propertyName,

  ArithOp: t.arithmeticOperator,
  "~": t.operator,

  CostTotal: t.special(t.operator),
  CostMerge: t.special(t.operator),

  "{ } {{ }}": t.brace,
  "( )": t.paren,
  ",": t.separator,
  ":": t.punctuation,
  "@ @@": t.operator,

  OrgMarker: t.heading,
});

// Fold from the end of the header line, so comment lines above the first
// posting or metadata line fold too, to the end of the last line, before
// the line break the directive ends with.
export const beancountFolding = foldNodeProp.add({
  DatedDirective: (node, state) => {
    let from = state.doc.lineAt(node.from).to;
    let to = state.doc.lineAt(node.to).from == node.to ? node.to - 1 : node.to;
    return from < to ? { from, to } : null;
  },
});

export const beancountIndentation = indentNodeProp.add({
  DatedDirective: context => context.baseIndent + context.unit,
  // A new, still empty line ends a dated directive the way a blank line
  // does, but right after one it is where its body goes on.
  File: context => {
    let before = context.node.childBefore(context.pos);
    return before && before.name == "DatedDirective" && before.to == context.pos ? context.unit : 0;
  },
});
