import { styleTags, tags as t } from "@lezer/highlight";
import { foldNodeProp, indentNodeProp } from "@codemirror/language";

export const beancountHighlighting = styleTags({
  LineComment: t.lineComment,

  String: t.string,
  Number: t.number,
  Date: t.literal,
  BooleanValue: t.bool,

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

  LotLabel: t.special(t.operator),
  ArithMult: t.special(t.operator),

  "{ } {{ }}": t.brace,
  "( )": t.paren,
  ",": t.separator,
  ":": t.punctuation,
  "@ @@": t.operator,

  OrgMarker: t.heading,
});

// Fold from the end of the header line, so comment lines above the first
// posting or metadata line fold too.
export const beancountFolding = foldNodeProp.add({
  DatedDirective: (node, state) => {
    let from = state.doc.lineAt(node.from).to;
    return from < node.to ? { from, to: node.to } : null;
  },
});

export const beancountIndentation = indentNodeProp.add({
  DatedDirective: context => context.baseIndent + context.unit,
});
