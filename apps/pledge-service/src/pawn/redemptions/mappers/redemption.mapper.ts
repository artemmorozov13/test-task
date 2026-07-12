import { PawnContract } from 'grpc-contracts';
import { Redemption } from '../entities/redemption.entity';
import { toDateOnly } from 'src/utils/date.util';
import { addMoney } from 'src/utils/money.util';

export class RedemptionMapper {
  static toGrpc(entity: Redemption): PawnContract.Redemption {
    const totalInterestAmount = addMoney([
      entity.baseInterestAmount,
      entity.overdueInterestAmount,
    ]);
    const totalAmount = addMoney([entity.principalAmount, totalInterestAmount]);

    return {
      id: entity.id,
      pledge_id: entity.pledgeId,
      redemption_date: String(entity.redemptionDate),
      principal_amount: entity.principalAmount,
      base_interest_amount: entity.baseInterestAmount,
      overdue_interest_amount: entity.overdueInterestAmount,
      overdue_days: entity.overdueDays,
      total_amount: totalAmount,
      total_interest_amount: totalInterestAmount,
      tariff_snapshot_json: JSON.stringify(entity.tariffSnapshot),
      created_at: entity.createdAt ? toDateOnly(entity.createdAt) : '',
    };
  }
}
