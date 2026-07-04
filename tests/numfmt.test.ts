import test from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber, groupDigits } from '../src/numfmt.ts';
import { parseCliArgs, run, usage } from '../src/cli.ts';

function capture() {
  const chunks: string[] = [];
  return {
    stream: {
      write(chunk: string) {
        chunks.push(chunk);
        return true;
      },
    },
    text() {
      return chunks.join('');
    },
  };
}

test('groups digits from the right', () => {
  assert.equal(groupDigits('1234567'), '1,234,567');
  assert.equal(groupDigits('1234567', 2, '_'), '1_23_45_67');
});

test('formats with default decimals and grouping', () => {
  assert.equal(formatNumber(1234567.891), '1,234,567.89');
});

test('formats negative values', () => {
  assert.equal(formatNumber(-9876.5, { decimals: 3 }), '-9,876.500');
});

test('accepts a plain decimal string', () => {
  assert.equal(formatNumber('+1234.5', { decimals: 2 }), '1,234.50');
});

test('can disable grouping', () => {
  assert.equal(formatNumber(1234567, { separator: '' }), '1234567.00');
});

test('trims trailing fractional zeros', () => {
  assert.equal(formatNumber(12.5, { decimals: 4, trimZeros: true }), '12.5');
  assert.equal(formatNumber(12, { decimals: 4, trimZeros: true }), '12');
});

test('rounds to the requested decimal count', () => {
  assert.equal(formatNumber(1.005, { decimals: 2 }), '1.00');
});

test('rejects exponent notation and stray text', () => {
  assert.throws(() => formatNumber('1e6'), /plain decimal number/);
  assert.throws(() => formatNumber('12,34'), /plain decimal number/);
});

test('rejects out of range options', () => {
  assert.throws(() => formatNumber(1, { decimals: 21 }), /decimals/);
  assert.throws(() => formatNumber(1, { groupSize: 0 }), /groupSize/);
  assert.throws(() => formatNumber(1, { separator: '1' }), /separator/);
});

test('parses cli defaults', () => {
  const parsed = parseCliArgs(['1234.5']);
  assert.equal(parsed.help, false);
  assert.equal(parsed.value, '1234.5');
  assert.equal(parsed.format.decimals, 2);
  assert.equal(parsed.format.separator, ',');
  assert.equal(parsed.format.groupSize, 3);
});

test('parses cli flags', () => {
  const parsed = parseCliArgs(['1234.5', '--decimals', '3', '--sep', '_', '--trim-zeros', '--no-group']);
  assert.equal(parsed.format.decimals, 3);
  assert.equal(parsed.format.separator, '');
  assert.equal(parsed.format.trimZeros, true);
});

test('run writes formatted output', () => {
  const out = capture();
  const err = capture();
  const code = run(['1234.5', '--decimals', '1'], out.stream, err.stream);
  assert.equal(code, 0);
  assert.equal(out.text(), '1,234.5\n');
  assert.equal(err.text(), '');
});

test('run handles help and invalid input', () => {
  const helpOut = capture();
  const helpCode = run(['--help'], helpOut.stream, capture().stream);
  assert.equal(helpCode, 0);
  assert.match(helpOut.text(), /Usage: numfmt/);

  const badOut = capture();
  const badErr = capture();
  const badCode = run(['not-a-number'], badOut.stream, badErr.stream);
  assert.equal(badCode, 2);
  assert.equal(badOut.text(), '');
  assert.match(badErr.text(), /numfmt: value is not a plain decimal number/);
});

test('usage lists the main flags', () => {
  assert.match(usage(), /--decimals/);
  assert.match(usage(), /--trim-zeros/);
});
