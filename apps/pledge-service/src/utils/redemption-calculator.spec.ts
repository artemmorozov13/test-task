import { addMoney } from './money.util';
import { calculateRedemption } from './redemption-calculator';

describe('redemption calculator', () => {
  const baseInput = {
    pledgeId: 'pledge-1',
    principalAmount: '10000.00',
    createdDate: '2026-07-01',
    basePeriodEndDate: '2026-07-06',
    baseInterestRate: '2.000000',
    overdueDailyInterestRate: '0.500000',
  };

  it('calculates redemption inside the base period', () => {
    expect(calculateRedemption({ ...baseInput, redemptionDate: '2026-07-04' })).toMatchObject({
      baseInterestAmount: '200.00',
      overdueDays: 0,
      overdueInterestAmount: '0.00',
      totalAmount: '10200.00',
    });
  });

  it('treats base period end date as non-overdue', () => {
    expect(calculateRedemption({ ...baseInput, redemptionDate: '2026-07-06' })).toMatchObject({
      overdueDays: 0,
      overdueInterestAmount: '0.00',
    });
  });

  it('counts the first day after base period as one overdue day', () => {
    expect(calculateRedemption({ ...baseInput, redemptionDate: '2026-07-07' }).overdueDays).toBe(1);
  });

  it('calculates several overdue days using the daily overdue rate', () => {
    expect(calculateRedemption({ ...baseInput, redemptionDate: '2026-07-09' })).toMatchObject({
      baseInterestAmount: '200.00',
      overdueDays: 3,
      overdueInterestAmount: '150.00',
      totalAmount: '10350.00',
    });
  });

  it('uses tariff rates from input instead of hardcoded values', () => {
    const cheaper = calculateRedemption({
      ...baseInput,
      baseInterestRate: '1.000000',
      overdueDailyInterestRate: '0.100000',
      redemptionDate: '2026-07-09',
    });
    const expensive = calculateRedemption({
      ...baseInput,
      baseInterestRate: '3.000000',
      overdueDailyInterestRate: '1.000000',
      redemptionDate: '2026-07-09',
    });

    expect(cheaper.totalAmount).toBe('10130.00');
    expect(expensive.totalAmount).toBe('10600.00');
  });

  it('sums several item amounts without floating point artifacts', () => {
    expect(addMoney(['30000.00', '15000.00'])).toBe('45000.00');
  });

  it('rounds base and overdue interest separately to kopecks before summing', () => {
    expect(
      calculateRedemption({
        pledgeId: 'pledge-2',
        principalAmount: '100.00',
        createdDate: '2026-07-01',
        basePeriodEndDate: '2026-07-02',
        baseInterestRate: '0.005000',
        overdueDailyInterestRate: '0.005000',
        redemptionDate: '2026-07-03',
      }),
    ).toMatchObject({
      baseInterestAmount: '0.01',
      overdueInterestAmount: '0.01',
      totalAmount: '100.02',
    });
  });

  it('rejects redemption before pledge creation date', () => {
    expect(() =>
      calculateRedemption({ ...baseInput, redemptionDate: '2026-06-30' }),
    ).toThrow('INVALID_REDEMPTION_DATE');
  });
});
