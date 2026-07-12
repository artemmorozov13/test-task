import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createPledge, listActiveClientPledges, listPledges } from '../api/requests';

export const pledgeQueries = {
  all: ['pledges'] as const,
  list: () => [...pledgeQueries.all, 'list'] as const,
  activeByClient: (clientId: string) => [...pledgeQueries.all, 'active', clientId] as const,
};

export function usePledges() {
  return useQuery({
    queryKey: pledgeQueries.list(),
    queryFn: listPledges,
  });
}

export function useActiveClientPledges(clientId?: string) {
  return useQuery({
    queryKey: pledgeQueries.activeByClient(clientId ?? ''),
    queryFn: () => listActiveClientPledges(clientId!),
    enabled: Boolean(clientId),
  });
}

export function useCreatePledge() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPledge,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: pledgeQueries.list() });
      queryClient.invalidateQueries({ queryKey: pledgeQueries.activeByClient(variables.clientId) });
    },
  });
}
