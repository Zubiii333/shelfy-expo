import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '@/lib/constants';

interface ProductCardProps {
  name: string;
  category: string;
  price: number;
  onPress?: () => void;
}

export function ProductCard({ name, category, price, onPress }: ProductCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.imagePlaceholder}>
        <Text style={styles.emoji}>📦</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>
        <Text style={styles.category}>{category}</Text>
        <Text style={styles.price}>৳{price}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: COLORS.black,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  imagePlaceholder: {
    height: 120,
    backgroundColor: COLORS.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 40 },
  info: { padding: 12 },
  name: { fontSize: 14, fontWeight: '500', color: COLORS.gray[800] },
  category: { fontSize: 12, color: COLORS.gray[400], marginTop: 2 },
  price: { fontSize: 16, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
});
