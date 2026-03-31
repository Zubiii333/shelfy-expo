import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { apiClient } from '@/lib/apiClient';
import { NEARBY_RADIUS_METERS } from '@/lib/constants';

export interface NearbyShop {
  id: string;
  name: string;
  distance: number;
  price: number;
}

export function useNearbyShops(productId: string, radius = NEARBY_RADIUS_METERS) {
  const result = useQuery({
    queryKey: ['nearby', productId, radius],
    queryFn: async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return apiClient.get<NearbyShop[]>(
        `/shops/nearby?lat=${coords.latitude}&lng=${coords.longitude}&radius=${radius}&product=${productId}`
      );
    },
    enabled: !!productId,
  });

  return {
    shops: result.data || [],
    isLoading: result.isLoading,
    error: result.error,
  };
}
