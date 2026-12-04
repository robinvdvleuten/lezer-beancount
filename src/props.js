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

// The block starts at the newline that ends its directive's first line.
export const beancountFolding = foldNodeProp.add({
  "PostingBlock MetadataBlock": node => ({ from: node.from, to: node.to }),
});

export const beancountIndentation = indentNodeProp.add({
  DatedDirective: context => context.baseIndent + context.unit,
});
