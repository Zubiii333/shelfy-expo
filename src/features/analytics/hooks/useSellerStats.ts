import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

interface SellerStats {
  todaySales: number;
  todayRevenue: number;
  totalProducts: number;
  lowStock: number;
  returns: number;
  itemsSold: number;
}

export function useSellerStats() {
  const result = useQuery({
    queryKey: ['seller-stats'],
    queryFn: () => apiClient.get<SellerStats>('/seller/analytics/stats'),
  });

  return {
    stats: result.data,
    isLoading: result.isLoading,
    error: result.error,
  };
}
