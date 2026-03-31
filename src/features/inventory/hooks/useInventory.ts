import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface InventoryItem {
  id: string;
  name: string;
  barcode: string;
  price: number;
  stock: number;
  category?: string;
}

export function useInventory() {
  const query = useQuery({
    queryKey: ['inventory'],
    queryFn: () => apiClient.get<InventoryItem[]>('/seller/inventory'),
  });

  return {
    items: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
