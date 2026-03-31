import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import { Product } from './useProducts';

export function useProduct(id: string) {
  const result = useQuery({
    queryKey: ['product', id],
    queryFn: () => apiClient.get<Product>(`/products/${id}`),
    enabled: !!id,
  });

  return {
    product: result.data,
    isLoading: result.isLoading,
    error: result.error,
  };
}
