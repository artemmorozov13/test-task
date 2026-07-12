import { CatalogContract } from 'grpc-contracts';
import { CatalogSection } from '../entities/catalog-section.entity';

export class CatalogSectionMapper {
  static toGrpc(entity: CatalogSection): CatalogContract.CatalogSection {
    return {
      id: entity.id,
      name: entity.name,
      code: entity.code,
    };
  }
}
