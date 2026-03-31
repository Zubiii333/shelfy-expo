import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useProducts } from '@/features/products/hooks/useProducts';

const CORAL = '#FF5A5F';
const INK = '#1A1A2E';
const SLATE = '#6B7AA1';
const SILVER = '#E8EAF2';
const BG = '#F0F2FA';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const { products, isLoading } = useProducts(query);
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>Search</Text>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={SLATE} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor={SLATE}
            value={query}
            onChangeText={setQuery}
            autoFocus={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={SLATE} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centerWrap}>
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          style={{ backgroundColor: BG }}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
          renderItem={({ item }) => (
            <Link href={`/(user)/product/${item.id}`} asChild>
              <TouchableOpacity style={styles.productCard} activeOpacity={0.8}>
                <View style={styles.productIcon}>
                  <Ionicons name="cube-outline" size={20} color={CORAL} />
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.productCategory}>{item.category}</Text>
                </View>
                <Text style={styles.productPrice}>৳{item.price}</Text>
                <Ionicons name="chevron-forward" size={16} color={SILVER} />
              </TouchableOpacity>
            </Link>
          )}
          ListEmptyComponent={
            <View style={styles.centerWrap}>
              <Ionicons name={query ? 'search-outline' : 'storefront-outline'} size={48} color={SILVER} />
              <Text style={styles.emptyTitle}>{query ? 'No results found' : 'Start searching'}</Text>
              <Text style={styles.emptySub}>{query ? `No products match "${query}"` : 'Type to search for products'}</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: '#fff', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: SILVER },
  headerTitle: { fontSize: 22, fontWeight: '700', color: INK, marginBottom: 12 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F7F8FC', borderRadius: 14, borderWidth: 1, borderColor: SILVER, paddingHorizontal: 14, height: 48 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: INK },
  listContent: { padding: 16, gap: 10 },
  productCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 14, shadowColor: INK, shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  productIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFE8E9', alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1 },
  productName: { fontSize: 15, fontWeight: '600', color: INK },
  productCategory: { fontSize: 13, color: SLATE, marginTop: 2 },
  productPrice: { fontSize: 16, fontWeight: '700', color: CORAL },
  centerWrap: { alignItems: 'center', paddingTop: 80, gap: 8 },
  loadingText: { color: SLATE, fontSize: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: INK },
  emptySub: { fontSize: 14, color: SLATE, textAlign: 'center' },
});
