import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { formatNumber, type FormatOptions } from './numfmt.ts';

export interface CliOptions {
  value: string;
  format: FormatOptions;
  help: boolean;
}

interface WriteSink {
  write(chunk: string): unknown;
}

function parseIntegerFlag(input: string | undefined, fallback: number, name: string): number {
  if (input === undefined) {
    return fallback;
  }
  if (!/^\d+$/.test(input)) {
    throw new Error(`${name} must be a non-negative integer`);
  }
  return Number(input);
}

export function usage(): string {
  return [
    'Usage: numfmt <number> [options]',
    '',
    'Options:',
    '  --decimals N      fractional digits (default: 2)',
    '  --sep TEXT        thousands separator (default: ,)',
    '  --group-size N    digits per group (default: 3)',
    '  --trim-zeros      remove trailing fractional zeros',
    '  --no-group        disable digit grouping',
    '  -h, --help        show this help',
  ].join('\n');
}

export function parseCliArgs(argv: string[]): CliOptions {
  const parsed = parseArgs({
    args: argv,
    allowPositionals: true,
    strict: true,
    options: {
      decimals: { type: 'string' },
      sep: { type: 'string' },
      'group-size': { type: 'string' },
      'trim-zeros': { type: 'boolean' },
      'no-group': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (parsed.values.help) {
    return { value: '', format: {}, help: true };
  }
  if (parsed.positionals.length !== 1) {
    throw new Error('expected exactly one number');
  }

  const separator = parsed.values['no-group'] ? '' : parsed.values.sep ?? ',';
  return {
    value: parsed.positionals[0],
    format: {
      decimals: parseIntegerFlag(parsed.values.decimals, 2, 'decimals'),
      separator,
      groupSize: parseIntegerFlag(parsed.values['group-size'], 3, 'group-size'),
      trimZeros: Boolean(parsed.values['trim-zeros']),
    },
    help: false,
  };
}

export function run(argv: string[], stdout: WriteSink = process.stdout, stderr: WriteSink = process.stderr): number {
  try {
    const options = parseCliArgs(argv);
    if (options.help) {
      stdout.write(`${usage()}\n`);
      return 0;
    }
    stdout.write(`${formatNumber(options.value, options.format)}\n`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    stderr.write(`numfmt: ${message}\n`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = run(process.argv.slice(2));
}
