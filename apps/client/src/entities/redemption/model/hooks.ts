import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import { pledgeQueries } from '@entities/pledge';
import { previewRedemption, redeemPledge } from '../api/requests';

export const redemptionQueries = {
  all: ['redemptions'] as const,
  preview: (pledgeId: string, redemptionDate?: string) =>
    [...redemptionQueries.all, 'preview', pledgeId, redemptionDate ?? 'today'] as const,
};

export function usePreviewRedemption() {
  return useMutation({
    mutationFn: ({ pledgeId, redemptionDate }: { pledgeId: string; redemptionDate?: string }) =>
      previewRedemption(pledgeId, { redemptionDate }),
  });
}

export function useRedemptionPreviews(pledgeIds: string[], redemptionDate?: string) {
  return useQueries({
    queries: pledgeIds.map((pledgeId) => ({
      queryKey: redemptionQueries.preview(pledgeId, redemptionDate),
      queryFn: () => previewRedemption(pledgeId, { redemptionDate }),
      enabled: Boolean(pledgeId),
    })),
  });
}

export function useRedeemPledge(clientId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pledgeId, redemptionDate }: { pledgeId: string; redemptionDate?: string }) =>
      redeemPledge(pledgeId, { redemptionDate }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pledgeQueries.list() });
      if (clientId) {
        queryClient.invalidateQueries({ queryKey: pledgeQueries.activeByClient(clientId) });
      }
    },
  });
}
