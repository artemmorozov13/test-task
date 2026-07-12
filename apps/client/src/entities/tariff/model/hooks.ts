import { useQuery } from '@tanstack/react-query';
import { listTariffs } from '../api/requests';

export const tariffQueries = {
  all: ['tariffs'] as const,
};

export function useTariffs() {
  return useQuery({
    queryKey: tariffQueries.all,
    queryFn: listTariffs,
  });
}
