import { ConsumerContract } from 'grpc-contracts';
import { Consumer } from '../entities/consumer.entity';

export class ConsumerMapper {
  static toGrpc(entity: Consumer): ConsumerContract.Consumer {
    return {
      id: entity.id,
      full_name: entity.fullName,
      phone: entity.phone,
      normalized_phone: entity.normalizedPhone,
      passport_number: entity.passportNumber ?? undefined,
      created_at: entity.createdAt?.toISOString(),
      updated_at: entity.updatedAt?.toISOString(),
    };
  }
}
