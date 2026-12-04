import { styleTags, tags as t } from "@lezer/highlight";
import { foldNodeProp, foldInside, indentNodeProp } from "@codemirror/language";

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
  identifier: t.name,

  ArithOp: t.arithmeticOperator,
  PriceOp: t.operator,
  "~": t.operator,

  LotLabel: t.special(t.operator),
  CostMerge: t.special(t.operator),

  "{ } {{ }}": t.brace,
  "( )": t.paren,
  ",": t.separator,
  ":": t.punctuation,
  "@ @@": t.operator,

  OrgHeader: t.heading,
  OrgMarker: t.heading,
});

export const beancountFolding = foldNodeProp.add({
  PostingBlock: foldInside,
  MetadataBlock: foldInside,
});

export const beancountIndentation = indentNodeProp.add({
  DatedDirective: context => context.baseIndent + context.unit,
});
