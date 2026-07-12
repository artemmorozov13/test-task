import { apiRequest } from '@shared/api/http';
import { CatalogItemListResponse, CatalogItemResponse, CreateCatalogItemDto } from '../model/types';

export function listCatalogItems(categoryId?: string, limit = 500): Promise<CatalogItemListResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (categoryId) {
    params.set('categoryId', categoryId);
  }

  return apiRequest(`/catalog/items?${params.toString()}`);
}

export function createCatalogItem(dto: CreateCatalogItemDto): Promise<CatalogItemResponse> {
  return apiRequest('/catalog/items', {
    method: 'POST',
    body: dto,
  });
}
