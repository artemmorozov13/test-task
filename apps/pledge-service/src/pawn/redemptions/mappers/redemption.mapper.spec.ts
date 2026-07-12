import { Redemption } from '../entities/redemption.entity';
import { RedemptionMapper } from './redemption.mapper';

describe('RedemptionMapper', () => {
  it('returns total amount with overdue interest included', () => {
    const redemption = {
      id: 'redemption-id',
      pledgeId: 'pledge-id',
      redemptionDate: '2026-08-11',
      principalAmount: '3000.00',
      baseInterestAmount: '60.00',
      overdueInterestAmount: '180.00',
      overdueDays: 20,
      totalAmount: '3060.00',
      tariffSnapshot: {},
      createdAt: new Date('2026-08-11T00:00:00.000Z'),
    } as Redemption;

    expect(RedemptionMapper.toGrpc(redemption)).toMatchObject({
      principal_amount: '3000.00',
      base_interest_amount: '60.00',
      overdue_interest_amount: '180.00',
      overdue_days: 20,
      total_interest_amount: '240.00',
      total_amount: '3240.00',
    });
  });
});
