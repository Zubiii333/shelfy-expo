import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface Order {
  id: string;
  shopName: string;
  status: 'pending' | 'completed' | 'cancelled';
  itemCount: number;
  total: number;
  createdAt: string;
}

export function useOrders() {
  const result = useQuery({
    queryKey: ['orders'],
    queryFn: () => apiClient.get<Order[]>('/user/orders'),
  });

  return {
    orders: result.data || [],
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}
