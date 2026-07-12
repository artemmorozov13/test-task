export function normalizeMoneyInput(value: string): string {
  const normalized = value.replace(',', '.').replace(/[^\d.]/g, '');
  const [integerPart = '', ...fractionParts] = normalized.split('.');
  const fractionPart = fractionParts.join('').slice(0, 2);

  if (!fractionParts.length) {
    return integerPart;
  }

  return `${integerPart}.${fractionPart}`;
}

export function formatMoneyRubles(value: string): string {
  const normalized = normalizeMoneyInput(value);
  if (!normalized) {
    return '';
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount)) {
    return '';
  }

  return amount.toFixed(2);
}

export function normalizePhoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '');

  if (digits.length === 11 && digits.startsWith('8')) {
    return `7${digits.slice(1)}`;
  }

  if (digits.length === 10) {
    return `7${digits}`;
  }

  return digits;
}

export function formatRussianPhoneInput(value: string): string {
  const normalized = normalizePhoneDigits(value).slice(0, 11);
  const local = normalized.startsWith('7') ? normalized.slice(1) : normalized;
  const parts = [
    local.slice(0, 3),
    local.slice(3, 6),
    local.slice(6, 8),
    local.slice(8, 10),
  ];

  if (!local) {
    return '';
  }

  let result = '+7';
  if (parts[0]) {
    result += ` (${parts[0]}`;
  }
  if (parts[0].length === 3) {
    result += ')';
  }
  if (parts[1]) {
    result += ` ${parts[1]}`;
  }
  if (parts[2]) {
    result += `-${parts[2]}`;
  }
  if (parts[3]) {
    result += `-${parts[3]}`;
  }

  return result;
}
