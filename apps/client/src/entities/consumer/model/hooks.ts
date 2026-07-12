import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createConsumer, getConsumer, searchConsumers, updateConsumer } from '../api/requests';

export const consumerQueries = {
  all: ['consumers'] as const,
  search: (query: string) => [...consumerQueries.all, 'search', query] as const,
  list: (query: string, limit: number) => [...consumerQueries.all, 'list', query, limit] as const,
  detail: (id: string) => [...consumerQueries.all, 'detail', id] as const,
};

export function useConsumers(query = '', limit = 100) {
  return useQuery({
    queryKey: consumerQueries.list(query, limit),
    queryFn: () => searchConsumers(query, limit),
  });
}

export function useConsumerSearch(query: string) {
  return useQuery({
    queryKey: consumerQueries.search(query),
    queryFn: () => searchConsumers(query),
    enabled: query.trim().length > 0,
  });
}

export function useConsumer(id?: string) {
  return useQuery({
    queryKey: consumerQueries.detail(id ?? ''),
    queryFn: () => getConsumer(id!),
    enabled: Boolean(id),
  });
}

export function useCreateConsumer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createConsumer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: consumerQueries.all }),
  });
}

export function useUpdateConsumer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateConsumer,
    onSuccess: ({ consumer }) => {
      queryClient.invalidateQueries({ queryKey: consumerQueries.all });
      queryClient.setQueryData(consumerQueries.detail(consumer.id), { consumer });
    },
  });
}
