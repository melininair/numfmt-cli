# numfmt-cli

Small CLI for formatting numbers without depending on the host locale. It takes one number, applies fixed decimal places, and inserts thousands separators in the integer part.

The formatter is deliberately plain: no Intl.NumberFormat, no locale data, no surprises when a webhook payload contains a value that was already rendered somewhere else.

## What it does

- Parses a finite decimal number from the command line.
- Groups integer digits every three characters by default.
- Rounds to two decimal places unless `--decimals` says otherwise.
- Accepts a custom separator with `--sep`.
- Drops trailing fractional zeros with `--trim-zeros`.
- Rejects non-numeric input and out-of-range options with exit code 2.

## Usage

```sh
node --experimental-strip-types src/cli.ts 1234567.891 --decimals 2
# 1,234,567.89
```

Custom grouping for payload logs:

```sh
node --experimental-strip-types src/cli.ts -1234.5 --decimals 3 --sep "_"
# -1_234.500
```

Flags:

- `--decimals N` fixed fractional digits, 0 through 20.
- `--sep TEXT` separator for grouped digits; defaults to a comma.
- `--group-size N` digits per group, 1 through 12.
- `--trim-zeros` remove trailing zeros after the decimal point.
- `--no-group` disable separators entirely.
- `--help` print the short usage text.

## Edge cases

- A leading plus sign is accepted and removed.
- Negative zero prints without a minus sign.
- Empty input, exponent notation, and stray characters are rejected.
- The separator may not contain digits.
- Rounding uses JavaScript's fixed-point conversion, so values near the precision limit can look surprising.

## Tests

```sh
npm test
```

The suite uses `node:test` and covers grouping, rounding, validation, and the CLI entry point.
