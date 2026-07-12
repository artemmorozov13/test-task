import { PawnContract } from 'grpc-contracts';
import { Pledge } from '../entities/pledge.entity';
import { RedemptionMapper } from '../../redemptions/mappers/redemption.mapper';

export class PledgeMapper {
  static toGrpc(entity: Pledge): PawnContract.Pledge {
    return {
      id: entity.id,
      client_id: entity.consumerId,
      tariff_id: entity.tariffId,
      created_date: String(entity.createdDate),
      base_period_end_date: String(entity.basePeriodEndDate),
      principal_amount: entity.principalAmount,
      status: entity.status,
      consumer_full_name: entity.consumerFullName,
      consumer_phone: entity.consumerPhone,
      consumer_passport_number: entity.consumerPassportNumber ?? undefined,
      redemption: entity.redemption ? RedemptionMapper.toGrpc(entity.redemption) : undefined,
      items: (entity.items ?? []).map((item) => ({
        id: item.id,
        category_id: item.categoryId,
        category_code: item.categoryCode,
        category_name: item.categoryName,
        name: item.name,
        characteristics_json: JSON.stringify(item.characteristics),
        appraised_amount: item.appraisedAmount,
        catalog_item_id: item.catalogItemId ?? undefined,
      })),
    };
  }
}
