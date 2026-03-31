import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

interface AddProductData {
  name: string;
  barcode: string;
  price: number;
  stock: number;
}

export function useScanBarcode() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: AddProductData) =>
      apiClient.post('/seller/inventory', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    },
  });

  return {
    addProduct: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
}
