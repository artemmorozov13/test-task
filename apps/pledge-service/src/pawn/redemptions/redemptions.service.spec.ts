import { ConflictException } from '@nestjs/common';
import { Pledge, PledgeStatus } from '../pledges/entities/pledge.entity';
import { Tariff } from '../tariffs/entities/tariff.entity';
import { Redemption } from './entities/redemption.entity';
import { RedemptionsService } from './redemptions.service';

describe('RedemptionsService', () => {
  const pledge = {
    id: 'pledge-id',
    status: PledgeStatus.ACTIVE,
    principalAmount: '10000.00',
    tariffId: 'tariff-id',
    createdDate: '2026-07-01',
    basePeriodEndDate: '2026-07-06',
    tariff: {
      name: 'Техника 5 дней 2,158%',
      basePeriodDays: 5,
      baseInterestRate: '2.000000',
      overdueDailyInterestRate: '0.500000',
      overduePeriodDays: null,
    },
  } as Pledge;

  function createService(pledgeFromDb: Pledge | null) {
    const tariff = pledgeFromDb?.tariff ?? null;
    const manager = {
      findOne: jest.fn(async (target) => (target === Tariff ? tariff : pledgeFromDb)),
      create: jest.fn((_, entity) => entity),
      save: jest.fn(async (target, entity) => {
        if (target === Redemption) {
          return {
            id: 'redemption-id',
            ...entity,
            createdAt: new Date('2026-07-09T00:00:00.000Z'),
          };
        }

        return entity;
      }),
    };
    const dataSource = {
      transaction: jest.fn((callback) => callback(manager)),
    };
    const service = new RedemptionsService(dataSource as any, {} as any);

    return { service, manager };
  }

  it('persists redemption calculation and marks pledge as redeemed in one transaction', async () => {
    const { service, manager } = createService({ ...pledge });

    const result = await service.redeemPledge({
      pledge_id: 'pledge-id',
      redemption_date: '2026-07-09',
    });

    expect(manager.save).toHaveBeenNthCalledWith(
      1,
      Pledge,
      expect.objectContaining({ id: 'pledge-id', status: PledgeStatus.REDEEMED }),
    );
    expect(manager.save).toHaveBeenNthCalledWith(
      2,
      Redemption,
      expect.objectContaining({
        pledgeId: 'pledge-id',
        redemptionDate: '2026-07-09',
        principalAmount: '10000.00',
        baseInterestAmount: '200.00',
        overdueInterestAmount: '150.00',
        overdueDays: 3,
        totalAmount: '10350.00',
        tariffSnapshot: expect.objectContaining({
          name: 'Техника 5 дней 2,158%',
          basePeriodDays: 5,
          baseInterestRate: '2.000000',
          overdueDailyInterestRate: '0.500000',
          overduePeriodDays: null,
        }),
      }),
    );
    expect(result.redemption?.total_amount).toBe('10350.00');
    expect(result.redemption?.total_interest_amount).toBe('350.00');
  });

  it('rejects repeated redemption before creating a second operation', async () => {
    const { service, manager } = createService({
      ...pledge,
      status: PledgeStatus.REDEEMED,
    });

    await expect(
      service.redeemPledge({
        pledge_id: 'pledge-id',
        redemption_date: '2026-07-09',
      }),
    ).rejects.toThrow(ConflictException);
    expect(manager.create).not.toHaveBeenCalled();
    expect(manager.save).not.toHaveBeenCalled();
  });
});
