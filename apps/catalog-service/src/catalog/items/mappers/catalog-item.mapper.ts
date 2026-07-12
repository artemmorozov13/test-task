import { CatalogContract } from 'grpc-contracts';
import { CatalogItem } from '../entities/catalog-item.entity';

export class CatalogItemMapper {
  static toGrpc(entity: CatalogItem): CatalogContract.CatalogItem {
    return {
      id: entity.id,
      section_id: entity.category?.sectionId ?? '',
      section_code: entity.category?.section?.code ?? '',
      section_name: entity.category?.section?.name ?? '',
      category_id: entity.category?.parentId ?? entity.categoryId,
      category_code: entity.category?.parent?.code ?? entity.category?.code ?? '',
      category_name: entity.category?.parent?.name ?? entity.category?.name ?? '',
      subcategory_id: entity.category?.parentId ? entity.categoryId : undefined,
      subcategory_code: entity.category?.parentId ? entity.category?.code : undefined,
      subcategory_name: entity.category?.parentId ? entity.category?.name : undefined,
      name: entity.name,
      characteristics_json: JSON.stringify(entity.characteristics),
      created_at: entity.createdAt?.toISOString(),
      updated_at: entity.updatedAt?.toISOString(),
    };
  }
}
