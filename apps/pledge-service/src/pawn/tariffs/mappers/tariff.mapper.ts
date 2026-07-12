import { PawnContract } from 'grpc-contracts';
import { Tariff } from '../entities/tariff.entity';

export class TariffMapper {
  static toGrpc(entity: Tariff): PawnContract.Tariff {
    return {
      id: entity.id,
      name: entity.name,
      base_period_days: entity.basePeriodDays,
      base_interest_rate: entity.baseInterestRate,
      overdue_period_days: entity.overduePeriodDays ?? undefined,
      overdue_daily_interest_rate: entity.overdueDailyInterestRate,
    };
  }
}
