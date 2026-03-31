import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';

const CORAL = '#FF5A5F';
const INK = '#1A1A2E';
const SLATE = '#6B7AA1';
const SILVER = '#E8EAF2';
const BG = '#F0F2FA';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} showsVerticalScrollIndicator={false} style={{ backgroundColor: BG }}>
        {/* Avatar */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'User'}</Text>
          <Text style={styles.phone}>{user?.phone || ''}</Text>
          <TouchableOpacity style={styles.editBtn}>
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Menu */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.group}>
          {[
            { icon: 'location-outline' as const, label: 'Saved Addresses' },
            { icon: 'card-outline' as const, label: 'Payment Methods' },
            { icon: 'notifications-outline' as const, label: 'Notifications' },
            { icon: 'help-circle-outline' as const, label: 'Help & Support' },
          ].map((item) => (
            <TouchableOpacity key={item.label} style={styles.row} activeOpacity={0.7}>
              <View style={styles.rowLeft}>
                <View style={styles.rowIconWrap}>
                  <Ionicons name={item.icon} size={18} color={SLATE} />
                </View>
                <Text style={styles.rowLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={SILVER} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={18} color={CORAL} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: '#fff', paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: SILVER },
  headerTitle: { fontSize: 22, fontWeight: '700', color: INK },
  content: { padding: 16 },
  profileCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 24, shadowColor: INK, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: CORAL, alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: CORAL, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#fff' },
  name: { fontSize: 20, fontWeight: '700', color: INK },
  phone: { fontSize: 14, color: SLATE, marginTop: 4 },
  editBtn: { marginTop: 14, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: CORAL },
  editBtnText: { fontSize: 13, fontWeight: '600', color: CORAL },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: SLATE, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  group: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 20, overflow: 'hidden', shadowColor: INK, shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: SILVER },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIconWrap: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#F7F8FC', alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 15, color: INK },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFE8E9', borderRadius: 16, padding: 16 },
  logoutText: { fontSize: 15, fontWeight: '600', color: CORAL },
});
