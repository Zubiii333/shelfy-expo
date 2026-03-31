import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

type Period = 'day' | 'week' | 'month';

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

export function useAnalytics(period: Period) {
  const result = useQuery({
    queryKey: ['analytics', period],
    queryFn: () => apiClient.get<AnalyticsData>(`/seller/analytics?period=${period}`),
  });

  return {
    data: result.data,
    isLoading: result.isLoading,
    error: result.error,
  };
}
