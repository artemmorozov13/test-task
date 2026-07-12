const DAY_MS = 24 * 60 * 60 * 1000;

export interface DateProvider {
  today(): string;
}

export class SystemDateProvider implements DateProvider {
  today(): string {
    return toDateOnly(new Date());
  }
}

export function resolveDate(value: string | undefined, dateProvider: DateProvider): string {
  return value ? assertDateOnly(value) : dateProvider.today();
}

export function assertDateOnly(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('INVALID_DATE');
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || toDateOnly(date) !== value) {
    throw new Error('INVALID_DATE');
  }

  return value;
}

export function addCalendarDays(value: string, days: number): string {
  const date = parseDateOnly(value);
  date.setUTCDate(date.getUTCDate() + days);

  return toDateOnly(date);
}

export function calendarDayDiff(fromInclusive: string, toExclusive: string): number {
  return Math.floor((parseDateOnly(toExclusive).getTime() - parseDateOnly(fromInclusive).getTime()) / DAY_MS);
}

export function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseDateOnly(value: string): Date {
  assertDateOnly(value);
  return new Date(`${value}T00:00:00.000Z`);
}
