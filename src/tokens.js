import { ExternalTokenizer } from "@lezer/lr";
import { Indent, eol, eof, commentBreak, LineDate, Date as InlineDate, number, OrgMarker } from "./beancount.grammar.terms";

const newline = 10, carriageReturn = 13, space = 32, tab = 9, semicolon = 59, hash = 35;

const isDigit = ch => ch >= 48 && ch <= 57;
const isTagChar = ch =>
  isDigit(ch) || (ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) ||
  ch == 45 || ch == 95 || ch == 46 || ch == 47;

// Beancount's lexer reads a line's leading spaces and tabs as an indent,
// unless a carriage return is among them: a lone \r is whitespace to it,
// but no indent.
function indentAt(input, pos) {
  let start = pos, cr = false;
  for (;;) {
    let ch = input.peek(pos);
    if (ch == space || ch == tab) pos++;
    else if (ch == carriageReturn) { cr = true; pos++; }
    else break;
  }
  return { end: pos, indented: pos > start && !cr };
}

// Whether the line ending at the line break at pos holds only whitespace.
function blankBefore(input, pos) {
  while ([space, tab, carriageReturn].includes(input.peek(pos - 1))) pos--;
  let prev = input.peek(pos - 1);
  return prev < 0 || prev == newline;
}

// Line structure, as Beancount's lexer and grammar see it:
// - an indented line holding only a comment goes on the line before it,
//   when that one is no blank line: its line break is a commentBreak,
//   skipped;
// - any other line break is an eol, ending its line; a blank line, or one
//   holding a comment in column 1, ends a directive's body;
// - the indent of a line with content is an Indent, which continues a
//   directive's body (and is an error where none goes on: an indented
//   comment after a blank line too);
// - the end of the file ends its last line (eof, empty).
export const lineBreak = new ExternalTokenizer((input, stack) => {
  if (input.next < 0) {
    // Empty, so only where a line ends: elsewhere the parse ends.
    if (stack.canShift(eof)) input.acceptToken(eof);
    return;
  }
  if (input.next == newline) {
    let { end, indented } = indentAt(input, 1);
    if (indented && input.peek(end) == semicolon && !blankBefore(input, 0)) input.acceptToken(commentBreak, end);
    else input.acceptToken(eol, 1);
    return;
  }
  let prev = input.peek(-1);
  if (prev >= 0 && prev != newline) return;
  let { end, indented } = indentAt(input, 0);
  let next = input.peek(end);
  if (indented && next >= 0 && next != newline) input.acceptToken(Indent, end);
});

const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeap = year => year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);

// The end of the date at pos, as Beancount's lexer reads one: four or more
// digits, then twice a - or / and digits. -1 when there is none, 0 when
// there is one naming no day.
function dateEnd(input, pos) {
  let parts = [];
  for (let i = 0; i < 3; i++) {
    if (i > 0) {
      let sep = input.peek(pos);
      if (sep != 45 && sep != 47) return -1;
      pos++;
    }
    let start = pos, value = 0;
    while (isDigit(input.peek(pos))) value = value * 10 + input.peek(pos++) - 48;
    if (pos == start || (i == 0 && pos - start < 4)) return -1;
    parts.push(value);
  }
  let [year, month, day] = parts;
  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 ||
      day > (month == 2 && isLeap(year) ? 29 : daysInMonth[month - 1])) return 0;
  return pos;
}

// The end of the number at 0, as Beancount's lexer reads one: digits, with
// commas between groups of three after at most three, and a fraction, which
// may be empty ("5."). 0 for a malformed one.
function numberEnd(input) {
  let pos = 0;
  while (isDigit(input.peek(pos))) pos++;
  if (input.peek(pos) == 44 && (isDigit(input.peek(pos + 1)) || input.peek(pos + 1) == 44)) {
    if (pos > 3) return 0;
    while (input.peek(pos) == 44 && (isDigit(input.peek(pos + 1)) || input.peek(pos + 1) == 44)) {
      for (let i = 1; i <= 3; i++) if (!isDigit(input.peek(pos + i))) return 0;
      pos += 4;
      if (isDigit(input.peek(pos))) return 0;
    }
  }
  if (input.peek(pos) == 46) {
    pos++;
    while (isDigit(input.peek(pos))) pos++;
  }
  return pos;
}

// Dates and numbers, read together so that wherever a number may go a date
// is a date (and an error), as to Beancount. A directive starts with a date
// at the start of a line (LineDate); elsewhere a date is a value. A date
// naming no day or a malformed number is no token at all, so an error.
export const numbers = new ExternalTokenizer(input => {
  if (!isDigit(input.next)) return;
  let date = dateEnd(input, 0);
  if (date == 0) return;
  if (date < 0) {
    let end = numberEnd(input);
    if (end) input.acceptToken(number, end);
    return;
  }
  let back = 0;
  while ([space, tab, carriageReturn].includes(input.peek(back - 1))) back--;
  let atLineStart = input.peek(back - 1) < 0 || input.peek(back - 1) == newline;
  let lineStart = atLineStart && !indentAt(input, back).indented;
  input.acceptToken(lineStart ? LineDate : InlineDate, date);
});

const orgLineStarts = [42, 58, 35, 33, 38, 63, 37]; // * : # ! & ? %

// Beancount skips a line starting with one of *:#!&?% and another character
// (an org-mode heading or property, a flagged line), unless a # starts a tag.
export const orgLine = new ExternalTokenizer(input => {
  let prev = input.peek(-1);
  if (prev >= 0 && prev != newline) return;
  let first = input.next, second = input.peek(1);
  if (!orgLineStarts.includes(first) || second < 0 || second == newline ||
      (first == hash && isTagChar(second))) return;
  let pos = 1;
  while (input.peek(pos) >= 0 && input.peek(pos) != newline) pos++;
  input.acceptToken(OrgMarker, pos);
});
