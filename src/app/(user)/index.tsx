import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';

const CORAL = '#FF5A5F';
const INK = '#1A1A2E';
const SLATE = '#6B7AA1';
const GREEN = '#00C896';
const BG = '#F0F2FA';

export default function UserHomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: BG }}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'there'} 👋</Text>
            <Text style={styles.subtitle}>Find groceries near you</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <Ionicons name="notifications-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Search bar shortcut */}
        <Link href="/(user)/search" asChild>
          <TouchableOpacity style={styles.searchBar} activeOpacity={0.8}>
            <Ionicons name="search-outline" size={18} color={SLATE} />
            <Text style={styles.searchPlaceholder}>Search products...</Text>
          </TouchableOpacity>
        </Link>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { label: 'Search', icon: 'search-outline' as const, bg: '#FFE8E9', color: CORAL, href: '/(user)/search' as const },
              { label: 'Orders', icon: 'receipt-outline' as const, bg: '#E8F5F0', color: GREEN, href: '/(user)/orders' as const },
              { label: 'Nearby', icon: 'location-outline' as const, bg: '#EAE8FF', color: '#7C6FCD', href: '/(user)/search' as const },
              { label: 'Profile', icon: 'person-outline' as const, bg: '#FFF5E0', color: '#F59E0B', href: '/(user)/profile' as const },
            ].map((action) => (
              <Link key={action.label} href={action.href} asChild>
                <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
                  <View style={[styles.actionIcon, { backgroundColor: action.bg }]}>
                    <Ionicons name={action.icon} size={22} color={action.color} />
                  </View>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </TouchableOpacity>
              </Link>
            ))}
          </View>
        </View>

        {/* Nearby Shops */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nearby Shops</Text>
          <View style={styles.nearbyCard}>
            <Ionicons name="location-outline" size={32} color={SLATE} />
            <Text style={styles.nearbyTitle}>Enable Location</Text>
            <Text style={styles.nearbySub}>See shops within 25m of you</Text>
            <TouchableOpacity style={styles.enableBtn}>
              <Text style={styles.enableBtnText}>Enable Location</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: insets.bottom + 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: INK },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: INK, paddingHorizontal: 20, paddingBottom: 24 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  notifBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', marginHorizontal: 16, marginTop: -20, borderRadius: 14, padding: 14, shadowColor: INK, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  searchPlaceholder: { fontSize: 15, color: SLATE },
  section: { padding: 20, paddingBottom: 0 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: INK, marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '47%', backgroundColor: '#fff', borderRadius: 16, padding: 16, alignItems: 'center', gap: 10, shadowColor: INK, shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  actionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '600', color: INK },
  nearbyCard: { backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', gap: 8, shadowColor: INK, shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  nearbyTitle: { fontSize: 16, fontWeight: '600', color: INK },
  nearbySub: { fontSize: 13, color: SLATE },
  enableBtn: { marginTop: 8, backgroundColor: CORAL, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  enableBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
