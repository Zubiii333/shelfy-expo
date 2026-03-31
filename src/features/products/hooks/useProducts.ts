import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
}

export function useProducts(query: string) {
  const result = useQuery({
    queryKey: ['products', query],
    queryFn: () => apiClient.get<Product[]>(`/products?q=${encodeURIComponent(query)}`),
    enabled: query.length > 0,
  });

  return {
    products: result.data || [],
    isLoading: result.isLoading,
    error: result.error,
  };
}
