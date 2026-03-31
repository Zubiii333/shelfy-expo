import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useOrders } from '@/features/orders/hooks/useOrders';

const CORAL = '#FF5A5F';
const INK = '#1A1A2E';
const SLATE = '#6B7AA1';
const SILVER = '#E8EAF2';
const GREEN = '#00C896';
const BG = '#F0F2FA';

const STATUS_STYLES: Record<string, { bg: string; color: string; icon: any }> = {
  pending:   { bg: '#FEF3C7', color: '#92400E', icon: 'time-outline' },
  completed: { bg: '#D1FAE5', color: '#065F46', icon: 'checkmark-circle-outline' },
  cancelled: { bg: '#FEE2E2', color: '#991B1B', icon: 'close-circle-outline' },
};

export default function OrdersScreen() {
  const { orders, isLoading } = useOrders();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerWrap}>
          <Text style={styles.loading}>Loading orders...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          style={{ backgroundColor: BG }}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
          renderItem={({ item }) => {
            const s = STATUS_STYLES[item.status] || STATUS_STYLES.pending;
            return (
              <TouchableOpacity style={styles.orderCard} activeOpacity={0.8}>
                <View style={styles.orderTop}>
                  <View style={styles.orderIconWrap}>
                    <Ionicons name="receipt-outline" size={20} color={CORAL} />
                  </View>
                  <View style={styles.orderInfo}>
                    <Text style={styles.orderId}>Order #{item.id.slice(-6).toUpperCase()}</Text>
                    <Text style={styles.shopName}>{item.shopName}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                    <Ionicons name={s.icon} size={12} color={s.color} />
                    <Text style={[styles.statusText, { color: s.color }]}>{item.status}</Text>
                  </View>
                </View>
                <View style={styles.orderBottom}>
                  <Text style={styles.itemCount}>{item.itemCount} items</Text>
                  <Text style={styles.total}>৳{item.total}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.centerWrap}>
              <Ionicons name="receipt-outline" size={48} color={SILVER} />
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptySub}>Your orders will appear here</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: '#fff', paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: SILVER },
  headerTitle: { fontSize: 22, fontWeight: '700', color: INK },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  loading: { color: SLATE, fontSize: 14 },
  listContent: { padding: 16, gap: 12 },
  orderCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: INK, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  orderTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  orderIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFE8E9', alignItems: 'center', justifyContent: 'center' },
  orderInfo: { flex: 1 },
  orderId: { fontSize: 15, fontWeight: '700', color: INK },
  shopName: { fontSize: 13, color: SLATE, marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: SILVER },
  itemCount: { fontSize: 13, color: SLATE },
  total: { fontSize: 18, fontWeight: '700', color: INK },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: INK },
  emptySub: { fontSize: 14, color: SLATE },
});
