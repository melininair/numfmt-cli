import test from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber } from '../src/numfmt.ts';
import { run } from '../src/cli.ts';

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

test('decimals bounds are enforced', () => {
  assert.equal(formatNumber(1, { decimals: 0 }), '1');
  assert.throws(() => formatNumber(1, { decimals: -1 }), /decimals/);
  assert.throws(() => formatNumber(1, { decimals: 20.5 }), /decimals/);
});

test('group size bounds are enforced', () => {
  assert.equal(formatNumber(1234, { groupSize: 1 }), '1,2,3,4.00');
  assert.throws(() => formatNumber(1, { groupSize: 13 }), /groupSize/);
});

test('cli reports bad flag values', () => {
  const out = capture();
  const err = capture();
  const code = run(['1234', '--decimals=abc'], out.stream, err.stream);
  assert.equal(code, 2);
  assert.equal(out.text(), '');
  assert.match(err.text(), /decimals/);
});
