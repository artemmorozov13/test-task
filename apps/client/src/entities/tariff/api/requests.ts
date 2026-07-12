import { apiRequest } from '@shared/api/http';
import { TariffListResponse } from '../model/types';

export function listTariffs(): Promise<TariffListResponse> {
  return apiRequest('/pawn/tariffs');
}
