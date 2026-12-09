# The data subset this package reads and writes

## Scope

A document is a sequence of forms. A form is a list, a symbol, a string, a
number, or a boolean. A list is an opening parenthesis, zero or more forms, and a
closing parenthesis. A symbol is a run of characters that is not a string and not
a number. A string is double-quoted with backslash escapes. Numbers are integers
and decimals. Booleans are `#t` and `#f`.

Symbols are compared by name, not by identity: a symbol read twice with the same
name is the same symbol, and the package makes no promise beyond that.

## Out of scope, deliberately

Quote forms, quasiquote, unquote, vectors, characters, byte vectors, dotted pairs,
and reader macros. A document that needs them is not a data document, and should
be derived through Guile at build time rather than taught to this reader.

Comments: `;` to the end of the line. Nothing block-shaped.

## Why a subset

The configuration single source of truth is Guile Scheme, and the point of this
package is that a consumer can read a Scheme-shaped document without shipping a
Scheme interpreter. Every construct admitted here is one that a consumer can
represent in its own data model; every construct refused is one it could not.
