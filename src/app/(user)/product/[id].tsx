import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useProduct } from '@/features/products/hooks/useProduct';
import { useNearbyShops } from '@/features/products/hooks/useNearbyShops';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { product, isLoading } = useProduct(id);
  const { shops, isLoading: shopsLoading } = useNearbyShops(id);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text>Product not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        <Text style={styles.imagePlaceholder}>📦</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.price}>৳{product.price}</Text>
        <Text style={styles.description}>{product.description}</Text>
      </View>

      <View style={styles.shopsSection}>
        <Text style={styles.sectionTitle}>Available at nearby shops (25m)</Text>
        {shopsLoading ? (
          <Text style={styles.loading}>Finding shops...</Text>
        ) : shops?.length ? (
          shops.map((shop) => (
            <TouchableOpacity key={shop.id} style={styles.shopCard}>
              <View>
                <Text style={styles.shopName}>{shop.name}</Text>
                <Text style={styles.shopDistance}>{shop.distance}m away</Text>
              </View>
              <Text style={styles.shopPrice}>৳{shop.price}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.noShops}>No shops nearby have this product</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageContainer: { height: 250, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  imagePlaceholder: { fontSize: 80 },
  details: { padding: 20 },
  name: { fontSize: 24, fontWeight: 'bold' },
  category: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  price: { fontSize: 28, fontWeight: 'bold', color: '#10b981', marginTop: 12 },
  description: { fontSize: 16, color: '#6b7280', marginTop: 12, lineHeight: 24 },
  shopsSection: { padding: 20, borderTopWidth: 8, borderTopColor: '#f3f4f6' },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 16 },
  loading: { color: '#9ca3af' },
  shopCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#f9fafb', borderRadius: 12, marginBottom: 8 },
  shopName: { fontSize: 16, fontWeight: '500' },
  shopDistance: { fontSize: 14, color: '#9ca3af', marginTop: 2 },
  shopPrice: { fontSize: 18, fontWeight: '600', color: '#10b981' },
  noShops: { color: '#9ca3af', textAlign: 'center', paddingVertical: 20 },
});
