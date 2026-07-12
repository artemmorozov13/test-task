import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogItemQueries } from '@entities/catalog-item';
import { createItemCategory, listItemCategories } from '../api/requests';

export const itemCategoryQueries = {
  all: ['item-categories'] as const,
};

export function useItemCategories() {
  return useQuery({
    queryKey: itemCategoryQueries.all,
    queryFn: listItemCategories,
  });
}

export function useCreateItemCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createItemCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemCategoryQueries.all });
      queryClient.invalidateQueries({ queryKey: catalogItemQueries.all });
    },
  });
}
