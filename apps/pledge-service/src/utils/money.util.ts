const MONEY_SCALE = 100n;
const RATE_SCALE = 1_000_000n;

export function parseMoneyToCents(value: string | number): bigint {
  const raw = String(value).trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    throw new Error('INVALID_MONEY');
  }

  const [rubles, kopecks = ''] = raw.split('.');
  return BigInt(rubles) * MONEY_SCALE + BigInt(kopecks.padEnd(2, '0'));
}

export function formatCents(value: bigint): string {
  const sign = value < 0n ? '-' : '';
  const abs = value < 0n ? -value : value;
  const rubles = abs / MONEY_SCALE;
  const kopecks = abs % MONEY_SCALE;

  return `${sign}${rubles}.${kopecks.toString().padStart(2, '0')}`;
}

export function addMoney(values: Array<string | number>): string {
  return formatCents(values.reduce((sum, value) => sum + parseMoneyToCents(value), 0n));
}

export function isPositiveMoney(value: string | number): boolean {
  try {
    return parseMoneyToCents(value) > 0n;
  } catch {
    return false;
  }
}

export function calculatePercentAmount(amount: string, percentRate: string, days = 1): string {
  const amountCents = parseMoneyToCents(amount);
  const rate = parseRate(percentRate);
  const numerator = amountCents * rate * BigInt(days);
  const denominator = 100n * RATE_SCALE;

  return formatCents(roundHalfUp(numerator, denominator));
}

function parseRate(value: string): bigint {
  const raw = String(value).trim().replace(',', '.');
  if (!/^\d+(\.\d{1,6})?$/.test(raw)) {
    throw new Error('INVALID_RATE');
  }

  const [whole, fraction = ''] = raw.split('.');
  return BigInt(whole) * RATE_SCALE + BigInt(fraction.padEnd(6, '0'));
}

function roundHalfUp(numerator: bigint, denominator: bigint): bigint {
  return (numerator * 2n + denominator) / (denominator * 2n);
}
