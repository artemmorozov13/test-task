import { apiRequest } from '@shared/api/http';
import {
  CreateItemCategoryDto,
  ItemCategoryListResponse,
  ItemCategoryResponse,
} from '../model/types';

export function listItemCategories(): Promise<ItemCategoryListResponse> {
  return apiRequest('/catalog/categories');
}

export function createItemCategory(dto: CreateItemCategoryDto): Promise<ItemCategoryResponse> {
  return apiRequest('/catalog/categories', {
    method: 'POST',
    body: dto,
  });
}
