import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { T } from '@/lib/theme';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [lowStockAlert, setLowStockAlert] = useState(true);

  const initial = user?.name?.charAt(0).toUpperCase() || 'S';

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <Text style={s.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile card */}
        <TouchableOpacity style={[s.profileCard, T.shadowSm]} onPress={() => router.push('/(seller)/edit-profile')} activeOpacity={0.85}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.profileName}>{user?.name || 'Store Owner'}</Text>
            <Text style={s.profileRole}>
              {user?.role === 'seller' ? 'Seller' : 'Buyer'} · {user?.phone || ''}
            </Text>
          </View>
          <View style={s.profileBadge}>
            <Text style={s.profileBadgeText}>Edit</Text>
          </View>
        </TouchableOpacity>

        {/* Store */}
        <Text style={s.sectionLabel}>STORE</Text>
        <View style={[s.group, T.shadowSm]}>
          {[
            { icon: 'storefront-outline' as const, label: 'Store Profile', route: '/(seller)/store-profile' },
            { icon: 'person-outline' as const,     label: 'Edit Profile',  route: '/(seller)/edit-profile' },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[s.row, i === arr.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={s.rowLeft}>
                <View style={s.rowIconWrap}>
                  <Ionicons name={item.icon} size={17} color={T.primary} />
                </View>
                <Text style={s.rowLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={T.silver} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Notifications */}
        <Text style={s.sectionLabel}>NOTIFICATIONS</Text>
        <View style={[s.group, T.shadowSm]}>
          <View style={[s.row, { borderBottomWidth: 1 }]}>
            <View style={s.rowLeft}>
              <View style={[s.rowIconWrap, { backgroundColor: T.primaryBg }]}>
                <Ionicons name="notifications-outline" size={17} color={T.primary} />
              </View>
              <Text style={s.rowLabel}>Push Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: T.silver, true: T.primaryMid }}
              thumbColor={notifications ? T.primary : T.white}
            />
          </View>
          <View style={[s.row, { borderBottomWidth: 0 }]}>
            <View style={s.rowLeft}>
              <View style={[s.rowIconWrap, { backgroundColor: T.warningBg }]}>
                <Ionicons name="warning-outline" size={17} color={T.warning} />
              </View>
              <Text style={s.rowLabel}>Low Stock Alerts</Text>
            </View>
            <Switch
              value={lowStockAlert}
              onValueChange={setLowStockAlert}
              trackColor={{ false: T.silver, true: T.primaryMid }}
              thumbColor={lowStockAlert ? T.primary : T.white}
            />
          </View>
        </View>

        {/* Account */}
        <Text style={s.sectionLabel}>ACCOUNT</Text>
        <View style={[s.group, T.shadowSm]}>
          {[
            { icon: 'lock-closed-outline' as const,   label: 'Change Password', route: '/(seller)/change-password' },
            { icon: 'help-circle-outline' as const,   label: 'Help & Support',  route: null },
            { icon: 'document-text-outline' as const, label: 'Terms & Privacy', route: null },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[s.row, i === arr.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => item.route && router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={s.rowLeft}>
                <View style={s.rowIconWrap}>
                  <Ionicons name={item.icon} size={17} color={T.slate} />
                </View>
                <Text style={s.rowLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={T.silver} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity style={s.logoutBtn} onPress={logout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={18} color={T.danger} />
          <Text style={s.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={s.version}>Shelfy v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },

  header: {
    paddingHorizontal: 20, paddingBottom: 16,
    backgroundColor: T.white, borderBottomWidth: 1, borderBottomColor: T.silver,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: T.ink, letterSpacing: -0.4 },

  content: { padding: 16, gap: 8 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: T.white, borderRadius: 20, padding: 16, marginBottom: 8,
  },
  avatar: {
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: T.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: T.primary, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4,
  },
  avatarText: { color: T.white, fontWeight: '700', fontSize: 22 },
  profileName: { fontSize: 16, fontWeight: '700', color: T.ink },
  profileRole: { fontSize: 12, color: T.slate, marginTop: 2 },
  profileBadge: {
    backgroundColor: T.primaryBg, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  profileBadgeText: { fontSize: 11, fontWeight: '700', color: T.primary },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: T.slate,
    letterSpacing: 1, marginBottom: 8, marginTop: 8, marginLeft: 4,
  },
  group: {
    backgroundColor: T.white, borderRadius: 18, overflow: 'hidden', marginBottom: 4,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: T.surface,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIconWrap: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: T.surface, alignItems: 'center', justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, fontWeight: '500', color: T.ink },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: T.dangerBg, borderRadius: 16, padding: 16, marginTop: 8,
  },
  logoutText: { fontSize: 15, fontWeight: '600', color: T.danger },

  version: { fontSize: 12, color: T.slate, textAlign: 'center', marginTop: 8 },
});
