import { apiRequest } from '@shared/api/http';
import { RedemptionCalculation, RedemptionDateDto, RedemptionResponse } from '../model/types';

export function previewRedemption(
  pledgeId: string,
  dto: RedemptionDateDto,
): Promise<RedemptionCalculation> {
  return apiRequest(`/pawn/pledges/${pledgeId}/redemption-preview`, {
    method: 'POST',
    body: dto,
  });
}

export function redeemPledge(pledgeId: string, dto: RedemptionDateDto): Promise<RedemptionResponse> {
  return apiRequest(`/pawn/pledges/${pledgeId}/redeem`, {
    method: 'POST',
    body: dto,
  });
}
