import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCatalogSection, listCatalogSections } from '../api/requests';

export const catalogSectionQueries = {
  all: ['catalog-sections'] as const,
};

export function useCatalogSections() {
  return useQuery({
    queryKey: catalogSectionQueries.all,
    queryFn: listCatalogSections,
  });
}

export function useCreateCatalogSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCatalogSection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: catalogSectionQueries.all });
    },
  });
}
