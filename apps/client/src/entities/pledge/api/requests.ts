import { apiRequest } from '@shared/api/http';
import { CreatePledgeDto, PledgeListResponse, PledgeResponse } from '../model/types';

export function createPledge(dto: CreatePledgeDto): Promise<PledgeResponse> {
  return apiRequest('/pawn/pledges', {
    method: 'POST',
    body: dto,
  });
}

export function listPledges(): Promise<PledgeListResponse> {
  return apiRequest('/pawn/pledges');
}

export function listActiveClientPledges(clientId: string): Promise<PledgeListResponse> {
  return apiRequest(`/pawn/clients/${clientId}/pledges/active`);
}
