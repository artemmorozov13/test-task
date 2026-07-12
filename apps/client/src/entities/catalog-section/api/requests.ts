import { apiRequest } from '@shared/api/http';
import {
  CatalogSectionListResponse,
  CatalogSectionResponse,
  CreateCatalogSectionDto,
} from '../model/types';

export function listCatalogSections(): Promise<CatalogSectionListResponse> {
  return apiRequest('/catalog/sections');
}

export function createCatalogSection(dto: CreateCatalogSectionDto): Promise<CatalogSectionResponse> {
  return apiRequest('/catalog/sections', {
    method: 'POST',
    body: dto,
  });
}
