import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAnalytics } from '@/features/analytics/hooks/useAnalytics';
import { StatusBar } from 'expo-status-bar';
import { T } from '@/lib/theme';

type Period = 'day' | 'week' | 'month';

export default function AnalyticsScreen() {
  const [period, setPeriod] = useState<Period>('day');
  const { data, isLoading } = useAnalytics(period);
  const insets = useSafeAreaInsets();

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <Text style={s.headerTitle}>Analytics</Text>
        <View style={s.periodRow}>
          {(['day', 'week', 'month'] as Period[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[s.periodBtn, period === p && s.periodBtnActive]}
              onPress={() => setPeriod(p)}
              activeOpacity={0.8}
            >
              <Text style={[s.periodText, period === p && s.periodTextActive]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={s.skeletonWrap}>
            {/* Skeleton stat cards */}
            <View style={s.statsRow}>
              {[0, 1].map(i => (
                <View key={i} style={[s.statCard, { gap: 12 }]}>
                  <View style={[s.skel, { width: 32, height: 32, borderRadius: 10 }]} />
                  <View style={[s.skel, { width: '70%', height: 26 }]} />
                  <View style={[s.skel, { width: '50%', height: 12 }]} />
                </View>
              ))}
            </View>
            {/* Skeleton list */}
            <View style={s.section}>
              {[0, 1, 2].map(i => (
                <View key={i} style={[s.productRow, { borderBottomWidth: i < 2 ? 1 : 0 }]}>
                  <View style={[s.skel, { width: 28, height: 28, borderRadius: 8 }]} />
                  <View style={[s.skel, { flex: 1, height: 14 }]} />
                  <View style={[s.skel, { width: 56, height: 24, borderRadius: 12 }]} />
                </View>
              ))}
            </View>
          </View>
        ) : (
          <>
            {/* Revenue + Orders cards */}
            <View style={s.statsRow}>
              <View style={[s.statCard, s.statCardAccent]}>
                <View style={s.statIconWrap}>
                  <Ionicons name="cash-outline" size={18} color={T.white} />
                </View>
                <Text style={s.statValueWhite}>৳{data?.revenue?.toFixed(0) || 0}</Text>
                <Text style={s.statLabelWhite}>Revenue</Text>
              </View>
              <View style={s.statCard}>
                <View style={[s.statIconWrap, { backgroundColor: T.primaryBg }]}>
                  <Ionicons name="receipt-outline" size={18} color={T.primary} />
                </View>
                <Text style={s.statValue}>{data?.orders || 0}</Text>
                <Text style={s.statLabel}>Orders</Text>
              </View>
            </View>

            {/* Top Products */}
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Top Products</Text>
            </View>
            <View style={s.section}>
              {data?.topProducts?.length ? (
                data.topProducts.map((product, idx) => (
                  <View
                    key={product.id}
                    style={[s.productRow, idx === data.topProducts.length - 1 && { borderBottomWidth: 0 }]}
                  >
                    <View style={[s.rankBadge, idx === 0 && s.rankBadgeGold]}>
                      <Text style={[s.rankText, idx === 0 && s.rankTextGold]}>{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.productName}>{product.name}</Text>
                      {/* Progress bar */}
                      <View style={s.barBg}>
                        <View style={[
                          s.barFill,
                          { width: `${(product.sales / (data.topProducts[0]?.sales || 1)) * 100}%` },
                        ]} />
                      </View>
                    </View>
                    <View style={s.salesBadge}>
                      <Text style={s.salesText}>{product.sales} sold</Text>
                    </View>
                  </View>
                ))
              ) : (
                <View style={s.emptyWrap}>
                  <Ionicons name="bar-chart-outline" size={40} color={T.silver} />
                  <Text style={s.emptyText}>No data for this period</Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },

  header: {
    backgroundColor: T.white, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: T.silver,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: T.ink, letterSpacing: -0.4, marginBottom: 14 },
  periodRow: {
    flexDirection: 'row', backgroundColor: T.silver,
    borderRadius: 12, padding: 3, gap: 2,
  },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  periodBtnActive: {
    backgroundColor: T.white,
    ...T.shadowSm,
  },
  periodText: { fontSize: 13, fontWeight: '600', color: T.slate },
  periodTextActive: { color: T.primary },

  content: { padding: 16, paddingBottom: 100, gap: 16 },

  skeletonWrap: { gap: 16 },
  skel: { backgroundColor: T.silver, borderRadius: 6 },

  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1, backgroundColor: T.white, borderRadius: 20, padding: 18, gap: 8,
    ...T.shadowSm,
  },
  statCardAccent: { backgroundColor: T.primary },
  statIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  statValue: { fontSize: 26, fontWeight: '700', color: T.ink, letterSpacing: -0.5 },
  statValueWhite: { fontSize: 26, fontWeight: '700', color: T.white, letterSpacing: -0.5 },
  statLabel: { fontSize: 12, fontWeight: '500', color: T.slate, textTransform: 'uppercase', letterSpacing: 0.5 },
  statLabelWhite: { fontSize: 12, fontWeight: '500', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 0.5 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: T.ink, letterSpacing: -0.2 },

  section: {
    backgroundColor: T.white, borderRadius: 20, overflow: 'hidden',
    ...T.shadowSm,
  },
  productRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: T.surface,
  },
  rankBadge: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: T.surface, alignItems: 'center', justifyContent: 'center',
  },
  rankBadgeGold: { backgroundColor: T.warningBg },
  rankText: { fontSize: 12, fontWeight: '700', color: T.slate },
  rankTextGold: { color: T.warning },
  productName: { fontSize: 14, fontWeight: '600', color: T.ink, marginBottom: 5 },
  barBg: { height: 5, backgroundColor: T.surface, borderRadius: 99, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: T.primary, borderRadius: 99 },
  salesBadge: {
    backgroundColor: T.primaryBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  salesText: { fontSize: 12, fontWeight: '600', color: T.primary },

  emptyWrap: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyText: { color: T.slate, fontSize: 14 },
});
