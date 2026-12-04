import { ExternalTokenizer } from "@lezer/lr";
import { Indent } from "./beancount.grammar.terms";

const isNewline = ch => ch == 10 || ch == 13;
const isSpace = ch => ch == 32 || ch == 9;

// Like Beancount's own lexer, a line that holds only whitespace or a
// comment does not start with an Indent, so it cannot break a block.
export const indent = new ExternalTokenizer(input => {
  let pos = 0;
  while (isNewline(input.peek(pos))) pos++;
  if (pos == 0 || !isSpace(input.peek(pos))) return;
  while (isSpace(input.peek(pos))) pos++;
  let next = input.peek(pos);
  if (next < 0 || isNewline(next) || next == 59 /* ; */) return;
  input.acceptToken(Indent, pos);
});
