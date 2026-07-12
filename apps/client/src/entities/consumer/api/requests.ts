import { apiRequest } from '@shared/api/http';
import {
  ConsumerListResponse,
  ConsumerResponse,
  CreateConsumerDto,
  UpdateConsumerDto,
} from '../model/types';

export function createConsumer(dto: CreateConsumerDto): Promise<ConsumerResponse> {
  return apiRequest('/consumers', {
    method: 'POST',
    body: dto,
  });
}

export function updateConsumer(dto: UpdateConsumerDto): Promise<ConsumerResponse> {
  const { id, ...body } = dto;
  return apiRequest(`/consumers/${id}`, {
    method: 'PUT',
    body,
  });
}

export function getConsumer(id: string): Promise<ConsumerResponse> {
  return apiRequest(`/consumers/${id}`);
}

export function searchConsumers(query: string, limit = 20): Promise<ConsumerListResponse> {
  const params = new URLSearchParams({ query, limit: String(limit) });
  return apiRequest(`/consumers/search?${params.toString()}`);
}
