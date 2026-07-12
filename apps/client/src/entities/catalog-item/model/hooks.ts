import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCatalogItem, listCatalogItems } from '../api/requests';

export const catalogItemQueries = {
  all: ['catalog-items'] as const,
  list: (categoryId?: string) => [...catalogItemQueries.all, categoryId ?? 'all'] as const,
};

export function useCatalogItems(categoryId?: string) {
  return useQuery({
    queryKey: catalogItemQueries.list(categoryId),
    queryFn: () => listCatalogItems(categoryId),
  });
}

export function useCreateCatalogItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCatalogItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: catalogItemQueries.all });
    },
  });
}
