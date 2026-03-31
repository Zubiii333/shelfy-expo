import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { Link } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useInventory } from '@/features/inventory/hooks/useInventory';
import { StatusBar } from 'expo-status-bar';
import { T } from '@/lib/theme';

export default function InventoryScreen() {
  const { items, isLoading, error, refetch } = useInventory();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <View style={s.headerTop}>
          <Text style={s.headerTitle}>Inventory</Text>
          <Link href="/(seller)/inventory/add" asChild>
            <TouchableOpacity style={s.addBtn} activeOpacity={0.85}>
              <Ionicons name="add" size={18} color={T.white} />
              <Text style={s.addBtnText}>Add</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <View style={s.searchWrap}>
          <Ionicons name="search-outline" size={16} color={T.slate} style={s.searchIcon} />
          <TextInput
            style={s.searchInput}
            placeholder="Search products..."
            placeholderTextColor={T.slate}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={T.slate} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={s.center}>
          <View style={s.skeletonList}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={s.skeletonRow}>
                <View style={s.skeletonIcon} />
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={[s.skeletonLine, { width: '60%' }]} />
                  <View style={[s.skeletonLine, { width: '35%', height: 10 }]} />
                </View>
                <View style={[s.skeletonLine, { width: 48 }]} />
              </View>
            ))}
          </View>
        </View>
      ) : error ? (
        <View style={s.center}>
          <Ionicons name="cloud-offline-outline" size={48} color={T.silver} />
          <Text style={s.emptyTitle}>Failed to load</Text>
          <Text style={s.emptySub}>{(error as any)?.message || 'Check your connection'}</Text>
          <TouchableOpacity onPress={() => refetch()} style={s.retryBtn}>
            <Text style={s.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={s.itemCard}>
              <View style={s.itemIconWrap}>
                <Ionicons name="cube-outline" size={20} color={T.primary} />
              </View>
              <View style={s.itemInfo}>
                <Text style={s.itemName}>{item.name}</Text>
                {item.barcode ? (
                  <Text style={s.itemBarcode}>{item.barcode}</Text>
                ) : (
                  <Text style={s.itemCategory}>{item.category || 'General'}</Text>
                )}
              </View>
              <View style={s.itemMeta}>
                <Text style={s.itemPrice}>৳{item.price}</Text>
                <View style={[s.stockBadge, item.stock < 10 && s.stockBadgeLow]}>
                  <Text style={[s.stockText, item.stock < 10 && s.stockTextLow]}>
                    {item.stock} left
                  </Text>
                </View>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={s.emptyWrap}>
              <Ionicons name="cube-outline" size={48} color={T.silver} />
              <Text style={s.emptyTitle}>{search ? 'No results' : 'No products yet'}</Text>
              <Text style={s.emptySub}>
                {search ? 'Try a different search' : 'Tap Add to create your first product'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },

  header: {
    backgroundColor: T.white, paddingHorizontal: 20, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: T.silver,
  },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: T.ink, letterSpacing: -0.4 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: T.primary, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 9,
    ...T.shadowSm,
  },
  addBtnText: { color: T.white, fontSize: 14, fontWeight: '600' },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: T.surface, borderRadius: 12,
    borderWidth: 1.5, borderColor: T.silver,
    paddingHorizontal: 12, height: 44,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: T.ink },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },

  // Skeleton
  skeletonList: { width: '100%', gap: 10, padding: 16 },
  skeletonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: T.white, borderRadius: 16, padding: 14,
  },
  skeletonIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: T.silver },
  skeletonLine: { height: 13, borderRadius: 6, backgroundColor: T.silver },

  listContent: { padding: 16, gap: 10, paddingBottom: 100 },
  itemCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: T.white, borderRadius: 16, padding: 14,
    ...T.shadowSm,
  },
  itemIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: T.primaryBg, alignItems: 'center', justifyContent: 'center',
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '600', color: T.ink },
  itemBarcode: { fontSize: 12, color: T.slate, marginTop: 2, fontFamily: 'monospace' },
  itemCategory: { fontSize: 12, color: T.slate, marginTop: 2 },
  itemMeta: { alignItems: 'flex-end', gap: 6 },
  itemPrice: { fontSize: 15, fontWeight: '700', color: T.ink },
  stockBadge: {
    backgroundColor: T.successBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  stockBadgeLow: { backgroundColor: T.dangerBg },
  stockText: { fontSize: 11, fontWeight: '600', color: T.success },
  stockTextLow: { color: T.danger },

  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: T.ink },
  emptySub: { fontSize: 14, color: T.slate, textAlign: 'center' },
  retryBtn: {
    marginTop: 12, backgroundColor: T.primary,
    borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10,
  },
  retryText: { color: T.white, fontWeight: '600', fontSize: 14 },
});
