import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface SaleItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  total: number;
  subtotal: number;
  discount: number;
  payment_method: 'cash' | 'card' | 'mobile';
  status: 'completed' | 'voided' | 'held';
  created_at: string;
  item_count: number;
}

interface SalesResponse {
  sales: Sale[];
  total: number;
  limit: number;
  offset: number;
}

export function useSalesHistory(date?: string) {
  const params = date ? `?date=${date}` : '';
  const result = useQuery({
    queryKey: ['sales', date],
    queryFn: () => apiClient.get<SalesResponse>(`/seller/pos/sales${params}`),
  });

  return {
    sales: result.data?.sales || [],
    total: result.data?.total || 0,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

export function useHeldSales() {
  const result = useQuery({
    queryKey: ['held-sales'],
    queryFn: () => apiClient.get<Sale[]>('/seller/pos/held'),
  });

  return {
    held: result.data || [],
    isLoading: result.isLoading,
    refetch: result.refetch,
  };
}
