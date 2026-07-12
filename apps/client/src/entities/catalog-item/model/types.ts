export interface CatalogItem {
  id: string;
  section_id: string;
  section_code: string;
  section_name: string;
  category_id: string;
  category_code: string;
  category_name: string;
  subcategory_id?: string;
  subcategory_code?: string;
  subcategory_name?: string;
  name: string;
  characteristics_json: string;
  created_at: string;
  updated_at: string;
}

export interface CatalogItemListResponse {
  items: CatalogItem[];
}

export interface CatalogItemResponse {
  item: CatalogItem;
}

export interface CreateCatalogItemDto {
  categoryId: string;
  name: string;
  characteristics: Record<string, unknown>;
}
