import { addMoney, calculatePercentAmount } from './money.util';
import { calendarDayDiff } from './date.util';

export interface RedemptionCalculationInput {
  pledgeId: string;
  principalAmount: string;
  createdDate: string;
  basePeriodEndDate: string;
  baseInterestRate: string;
  overdueDailyInterestRate: string;
  redemptionDate: string;
}

export interface RedemptionCalculation {
  pledgeId: string;
  redemptionDate: string;
  principalAmount: string;
  baseInterestAmount: string;
  overdueInterestAmount: string;
  totalInterestAmount: string;
  overdueDays: number;
  totalAmount: string;
}

export function calculateRedemption(input: RedemptionCalculationInput): RedemptionCalculation {
  if (calendarDayDiff(input.createdDate, input.redemptionDate) < 0) {
    throw new Error('INVALID_REDEMPTION_DATE');
  }

  const overdueDays = Math.max(0, calendarDayDiff(input.basePeriodEndDate, input.redemptionDate));
  const baseInterestAmount = calculatePercentAmount(input.principalAmount, input.baseInterestRate);
  const overdueInterestAmount =
    overdueDays > 0
      ? calculatePercentAmount(input.principalAmount, input.overdueDailyInterestRate, overdueDays)
      : '0.00';
  const totalInterestAmount = addMoney([baseInterestAmount, overdueInterestAmount]);

  return {
    pledgeId: input.pledgeId,
    redemptionDate: input.redemptionDate,
    principalAmount: input.principalAmount,
    baseInterestAmount,
    overdueInterestAmount,
    totalInterestAmount,
    overdueDays,
    totalAmount: addMoney([input.principalAmount, totalInterestAmount]),
  };
}
