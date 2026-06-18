export interface FormatOptions {
  decimals?: number;
  separator?: string;
  groupSize?: number;
  trimZeros?: boolean;
}

const MAX_DECIMALS = 20;
const MAX_GROUP_SIZE = 12;

function requireInteger(value: number, name: string, min: number, max: number): number {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer between ${min} and ${max}`);
  }
  return value;
}

export function groupDigits(digits: string, groupSize = 3, separator = ','): string {
  if (!/^\d+$/.test(digits)) {
    throw new Error('digits must contain only 0-9');
  }
  const size = requireInteger(groupSize, 'groupSize', 1, MAX_GROUP_SIZE);
  if (separator === '') {
    return digits;
  }
  if (/\d/.test(separator)) {
    throw new Error('separator must not contain digits');
  }
  let output = '';
  for (let index = 0; index < digits.length; index += 1) {
    const remaining = digits.length - index;
    if (index > 0 && remaining % size === 0) {
      output += separator;
    }
    output += digits[index];
  }
  return output;
}

function parseNumericString(input: string): number {
  const trimmed = input.trim();
  if (trimmed === '') {
    throw new Error('value is empty');
  }
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)) {
    throw new Error(`value is not a plain decimal number: ${input}`);
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    throw new RangeError('value must be finite');
  }
  return parsed;
}

export function formatNumber(value: number | string, options: FormatOptions = {}): string {
  const decimals = requireInteger(options.decimals ?? 2, 'decimals', 0, MAX_DECIMALS);
  const groupSize = requireInteger(options.groupSize ?? 3, 'groupSize', 1, MAX_GROUP_SIZE);
  const separator = options.separator ?? ',';
  const numeric = typeof value === 'number' ? value : parseNumericString(value);
  if (!Number.isFinite(numeric)) {
    throw new RangeError('value must be finite');
  }
  const negative = numeric < 0;
  const absolute = Math.abs(numeric);
  const fixed = decimals > 0 ? absolute.toFixed(decimals) : Math.round(absolute).toString();
  const [whole, fraction = ''] = fixed.split('.');
  const grouped = groupDigits(whole, groupSize, separator);
  const trimmedFraction = options.trimZeros ? fraction.replace(/0+$/, '') : fraction;
  const body = trimmedFraction.length > 0 ? `${grouped}.${trimmedFraction}` : grouped;
  return negative ? `-${body}` : body;
}
