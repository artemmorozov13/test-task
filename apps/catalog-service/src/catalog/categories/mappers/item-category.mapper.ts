import { CatalogContract } from 'grpc-contracts';
import { ItemCategory } from '../entities/item-category.entity';

export class ItemCategoryMapper {
  static toGrpc(entity: ItemCategory): CatalogContract.ItemCategory {
    return {
      id: entity.id,
      section_id: entity.sectionId,
      section_code: entity.section?.code ?? '',
      section_name: entity.section?.name ?? '',
      parent_id: entity.parentId ?? undefined,
      name: entity.name,
      code: entity.code,
      characteristics: entity.characteristics.map((field) => ({
        code: field.code,
        name: field.name,
        type: field.type,
        required: field.required,
        enum_values: field.enumValues ?? [],
      })),
    };
  }
}
