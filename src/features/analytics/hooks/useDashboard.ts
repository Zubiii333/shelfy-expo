import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

interface SellerStats {
  todaySales: number;
  todayRevenue: number;
  totalProducts: number;
  totalQuantity: number;
  lowStock: number;
  returns: number;
  itemsSold: number;
}

interface TopProduct {
  id: string;
  name: string;
  sales: number;
}

interface AnalyticsData {
  revenue: number;
  orders: number;
  topProducts: TopProduct[];
  timeSeries: { label: string; revenue: number }[];
}

interface RecentSale {
  id: string;
  total: number;
  payment_method: string;
  status: string;
  created_at: string;
  item_count: number;
}

export function useDashboard() {
  const stats = useQuery({
    queryKey: ['seller-stats'],
    queryFn: () => apiClient.get<SellerStats>('/seller/analytics/stats'),
    refetchInterval: 30_000,
  });

  const analytics = useQuery({
    queryKey: ['analytics', 'day'],
    queryFn: () => apiClient.get<AnalyticsData>('/seller/analytics?period=day'),
    refetchInterval: 30_000,
  });

  const recentSales = useQuery({
    queryKey: ['recent-sales'],
    queryFn: () => apiClient.get<{ sales: RecentSale[] }>('/seller/pos/sales?limit=4'),
    refetchInterval: 30_000,
  });

  return {
    stats: stats.data,
    topProducts: analytics.data?.topProducts ?? [],
    timeSeries: analytics.data?.timeSeries ?? [],
    recentSales: recentSales.data?.sales ?? [],
    isLoading: stats.isLoading,
    refetch: () => {
      stats.refetch();
      analytics.refetch();
      recentSales.refetch();
    },
  };
}
