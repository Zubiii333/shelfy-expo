import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  Svg,
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  Line,
  Text as SvgText,
} from 'react-native-svg';
import React, { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/stores/authStore';
import { useDashboard } from '@/features/analytics/hooks/useDashboard';
import { T } from '@/lib/theme';

// ─── Local aliases ────────────────────────────────────────────────────────────
const BG       = T.surface;
const WHITE    = T.white;
const INK      = T.ink;
const INK_SOFT = T.inkSoft;
const SLATE    = T.slate;
const PURPLE   = T.primary;
const PURPLE_BG = T.primaryBg;
const TEAL     = T.info;
const CORAL    = T.danger;
const AMBER    = T.warning;
const GREEN    = T.success;
const SILVER   = T.silver;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function formatRevenue(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}K`;
  return `৳${n.toFixed(0)}`;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skel({ w, h, r = 8 }: { w: number | string; h: number; r?: number }) {
  return <View style={{ width: w as any, height: h, borderRadius: r, backgroundColor: SILVER }} />;
}

// ─── Stat card (matches the 2×2 grid in the reference) ───────────────────────
function StatCard({
  iconName, iconBg, iconColor, value, label, accent, isLoading,
}: {
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  iconBg: string;
  iconColor: string;
  value: string | number;
  label: string;
  accent?: boolean;
  isLoading?: boolean;
}) {
  return (
    <View style={[sc.card, accent && sc.cardAccent]}>
      <View style={sc.topRow}>
        <View style={[sc.iconWrap, { backgroundColor: accent ? 'rgba(255,255,255,0.25)' : iconBg }]}>
          <Ionicons name={iconName} size={16} color={accent ? WHITE : iconColor} />
        </View>
        <View style={[sc.pill, accent && sc.pillAccent]}>
          <Text style={[sc.pillText, accent && sc.pillTextAccent]}>Weekly ▾</Text>
        </View>
      </View>
      {isLoading
        ? <Skel w={64} h={26} r={6} />
        : <Text style={[sc.value, accent && { color: WHITE }]}>{value}</Text>
      }
      <View style={sc.labelRow}>
        <Text style={[sc.label, accent && { color: 'rgba(255,255,255,0.75)' }]}>{label}</Text>
        <View style={[sc.arrowWrap, accent && sc.arrowWrapAccent]}>
          <Ionicons name="arrow-up-outline" size={10} color={accent ? WHITE : PURPLE} />
        </View>
      </View>
    </View>
  );
}

const sc = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: WHITE, borderRadius: 20,
    padding: 16, gap: 8,
    shadowColor: '#7B61FF', shadowOpacity: 0.08, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  cardAccent: { backgroundColor: PURPLE },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconWrap: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  pill: {
    backgroundColor: PURPLE_BG, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  pillAccent: { backgroundColor: 'rgba(255,255,255,0.2)' },
  pillText: { fontSize: 10, fontWeight: '600', color: PURPLE },
  pillTextAccent: { color: WHITE },
  value: { fontSize: 26, fontWeight: '700', color: INK, letterSpacing: -0.5 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 12, color: SLATE, fontWeight: '500' },
  arrowWrap: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: PURPLE_BG, alignItems: 'center', justifyContent: 'center',
  },
  arrowWrapAccent: { backgroundColor: 'rgba(255,255,255,0.2)' },
});

// ─── Stock card — shows item count + total quantity ───────────────────────────
function StockCard({
  totalProducts, totalQuantity, isLoading,
}: {
  totalProducts: number;
  totalQuantity: number;
  isLoading: boolean;
}) {
  return (
    <View style={[sc.card, { gap: 0 }]}>
      {/* Header row */}
      <View style={[sc.topRow, { marginBottom: 10 }]}>
        <View style={[sc.iconWrap, { backgroundColor: T.infoBg }]}>
          <Ionicons name="cube-outline" size={16} color={T.info} />
        </View>
        <View style={sc.pill}>
          <Text style={sc.pillText}>Weekly ▾</Text>
        </View>
      </View>

      {/* Two mini-stats side by side */}
      {isLoading ? (
        <View style={{ gap: 6 }}>
          <Skel w={56} h={22} r={6} />
          <Skel w={72} h={11} r={4} />
        </View>
      ) : (
        <View style={stk.row}>
          {/* Items */}
          <View style={stk.half}>
            <Text style={stk.bigNum}>{totalProducts}</Text>
            <Text style={stk.subLabel}>Items</Text>
          </View>
          {/* Divider */}
          <View style={stk.divider} />
          {/* Qty */}
          <View style={stk.half}>
            <Text style={stk.bigNum}>
              {totalQuantity >= 1000
                ? `${(totalQuantity / 1000).toFixed(1)}k`
                : totalQuantity}
            </Text>
            <Text style={stk.subLabel}>Units</Text>
          </View>
        </View>
      )}

      {/* Label + arrow */}
      <View style={[sc.labelRow, { marginTop: 8 }]}>
        <Text style={sc.label}>Total Stock</Text>
        <View style={sc.arrowWrap}>
          <Ionicons name="arrow-up-outline" size={10} color={PURPLE} />
        </View>
      </View>
    </View>
  );
}

const stk = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  half: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 32, backgroundColor: SILVER },
  bigNum: { fontSize: 22, fontWeight: '700', color: INK, letterSpacing: -0.5 },
  subLabel: { fontSize: 10, fontWeight: '600', color: SLATE, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
});
function RevenueChart({
  timeSeries, isLoading,
}: {
  timeSeries: { label: string; revenue: number }[];
  isLoading: boolean;
}) {
  const W = 320;
  const H = 110;
  const PAD = { l: 8, r: 8, t: 16, b: 28 };
  const cW = W - PAD.l - PAD.r;
  const cH = H - PAD.t - PAD.b;

  const buildPath = () => {
    const data = timeSeries.length >= 2 ? timeSeries : null;
    if (!data) return { area: '', line: '', pts: [] as { x: number; y: number }[], peak: null as null | { x: number; y: number; val: number } };

    const max = Math.max(...data.map(d => d.revenue), 1);
    const pts = data.map((d, i) => ({
      x: PAD.l + (i / (data.length - 1)) * cW,
      y: PAD.t + cH - (d.revenue / max) * cH,
      val: d.revenue,
    }));

    // Catmull-Rom → cubic bezier for smooth curves
    const smooth = (p: typeof pts) => {
      let d = `M${p[0].x.toFixed(1)},${p[0].y.toFixed(1)}`;
      for (let i = 0; i < p.length - 1; i++) {
        const p0 = p[Math.max(i - 1, 0)];
        const p1 = p[i];
        const p2 = p[i + 1];
        const p3 = p[Math.min(i + 2, p.length - 1)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
      }
      return d;
    };

    const line = smooth(pts);
    const last = pts[pts.length - 1];
    const area = `${line} L${last.x.toFixed(1)},${(PAD.t + cH).toFixed(1)} L${PAD.l.toFixed(1)},${(PAD.t + cH).toFixed(1)} Z`;
    const peakIdx = pts.reduce((b, p, i) => p.val > pts[b].val ? i : b, 0);

    return { area, line, pts, peak: pts[peakIdx] };
  };

  const { area, line, pts, peak } = buildPath();
  const hasData = pts.length >= 2;

  // X-axis labels — show first, middle, last
  const labelPts = hasData
    ? [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]]
    : [];
  const labelData = labelPts.map(p => {
    const idx = pts.indexOf(p);
    return { x: p.x, label: timeSeries[idx]?.label ?? '' };
  });

  return (
    <View style={ch.wrap}>
      <View style={ch.header}>
        <View>
          <Text style={ch.title}>Revenue Flow</Text>
          {hasData && (
            <View style={ch.growthRow}>
              <Ionicons name="trending-up" size={13} color={GREEN} />
              <Text style={ch.growthText}> Today's trend</Text>
            </View>
          )}
        </View>
        <View style={ch.pill}>
          <Text style={ch.pillText}>Today ▾</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={{ height: H, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '100%', height: 6, borderRadius: 3, backgroundColor: SILVER }} />
        </View>
      ) : !hasData ? (
        <View style={ch.empty}>
          <Ionicons name="bar-chart-outline" size={32} color={SILVER} />
          <Text style={ch.emptyText}>No data yet today</Text>
        </View>
      ) : (
        <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={PURPLE} stopOpacity={0.18} />
              <Stop offset="100%" stopColor={PURPLE} stopOpacity={0} />
            </LinearGradient>
          </Defs>

          {/* Subtle grid */}
          {[0.33, 0.66].map((f, i) => (
            <Line
              key={i}
              x1={PAD.l} y1={PAD.t + cH * f}
              x2={W - PAD.r} y2={PAD.t + cH * f}
              stroke={SILVER} strokeWidth="1" strokeDasharray="4 4"
            />
          ))}

          {/* Area fill */}
          <Path d={area} fill="url(#revGrad)" />

          {/* Line */}
          <Path d={line} fill="none" stroke={PURPLE} strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" />

          {/* Peak dot */}
          {peak && (
            <>
              <Circle cx={peak.x} cy={peak.y} r="10" fill={PURPLE} fillOpacity={0.12} />
              <Circle cx={peak.x} cy={peak.y} r="5" fill={PURPLE} />
              <Circle cx={peak.x} cy={peak.y} r="3" fill={WHITE} />
            </>
          )}

          {/* X-axis labels */}
          {labelData.map((l, i) => (
            <SvgText
              key={i}
              x={l.x} y={H - 4}
              textAnchor="middle"
              fontSize="10" fontWeight="500"
              fill={SLATE}
            >
              {l.label}
            </SvgText>
          ))}
        </Svg>
      )}
    </View>
  );
}

const ch = StyleSheet.create({
  wrap: {
    backgroundColor: WHITE, borderRadius: 24, padding: 20,
    ...T.shadowSm,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  title: { fontSize: 15, fontWeight: '700', color: INK, letterSpacing: -0.2 },
  growthRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  growthText: { fontSize: 12, color: GREEN, fontWeight: '600' },
  pill: { backgroundColor: PURPLE_BG, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 11, fontWeight: '600', color: PURPLE },
  empty: { height: 80, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyText: { fontSize: 13, color: SLATE },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function SellerDashboard() {
  const { stats, timeSeries, recentSales, isLoading, refetch } = useDashboard();
  const { user } = useAuthStore();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const firstName = user?.name?.split(' ')[0] ?? 'Seller';

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 }]}
      >
        {/* ── Header ── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{firstName[0].toUpperCase()}</Text>
            </View>
            <View>
              <Text style={s.greeting}>☀ {greeting()}</Text>
              <Text style={s.userName}>{firstName}</Text>
            </View>
          </View>
          <View style={s.headerRight}>
            <TouchableOpacity
              style={s.headerBtn}
              onPress={() => router.push('/(seller)/analytics')}
              accessibilityLabel="Analytics"
            >
              <Ionicons name="bar-chart-outline" size={16} color={INK_SOFT} />
              <Text style={s.headerBtnText}>Stats</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.notifBtn}
              onPress={() => router.push('/(seller)/inventory')}
              accessibilityLabel="Notifications"
            >
              {(stats?.lowStock ?? 0) > 0 && <View style={s.notifDot} />}
              <Ionicons name="notifications-outline" size={20} color={INK} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── 2×2 stat grid ── */}
        <View style={s.grid}>
          {/* Row 1 */}
          <View style={s.gridRow}>
            <StatCard
              iconName="storefront-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              value={isLoading ? '–' : formatRevenue(stats?.todayRevenue ?? 0)}
              label="Total Stock Value"
              accent
              isLoading={isLoading}
            />
            <StockCard
              totalProducts={stats?.totalProducts ?? 0}
              totalQuantity={stats?.totalQuantity ?? 0}
              isLoading={isLoading}
            />
          </View>

          {/* Row 2 */}
          <View style={s.gridRow}>
            <StatCard
              iconName="alert-circle-outline"
              iconBg="#FFF0F0"
              iconColor={CORAL}
              value={isLoading ? '–' : (stats?.lowStock ?? 0)}
              label="Out of Stock"
              isLoading={isLoading}
            />
            <StatCard
              iconName="trending-down-outline"
              iconBg="#FFF8E6"
              iconColor={AMBER}
              value={isLoading ? '–' : (stats?.itemsSold ?? 0)}
              label="Low Stack"
              isLoading={isLoading}
            />
          </View>
        </View>

        {/* ── Revenue chart ── */}
        <RevenueChart timeSeries={timeSeries} isLoading={isLoading} />

        {/* ── Recent sales ── */}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Recent Sales</Text>
          <TouchableOpacity onPress={() => router.push('/(seller)/analytics')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={s.sectionLink}>See all</Text>
          </TouchableOpacity>
        </View>

        <View style={s.txnCard}>
          {isLoading ? (
            [0, 1, 2].map(i => (
              <View key={i} style={[s.txnRow, i === 2 && { borderBottomWidth: 0 }]}>
                <Skel w={40} h={40} r={12} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Skel w="55%" h={13} />
                  <Skel w="35%" h={11} />
                </View>
                <Skel w={50} h={14} />
              </View>
            ))
          ) : recentSales.length === 0 ? (
            <View style={s.empty}>
              <Ionicons name="receipt-outline" size={36} color={SILVER} />
              <Text style={s.emptyTitle}>No sales yet today</Text>
              <Text style={s.emptySub}>Complete a sale to see it here</Text>
            </View>
          ) : (
            recentSales.map((sale, i) => (
              <View key={sale.id} style={[s.txnRow, i === recentSales.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={s.txnIcon}>
                  <Ionicons name="cart-outline" size={16} color={PURPLE} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.txnName}>Sale #{sale.id.slice(-6).toUpperCase()}</Text>
                  <Text style={s.txnMeta}>{sale.item_count} item{sale.item_count !== 1 ? 's' : ''} · {formatTime(sale.created_at)}</Text>
                </View>
                <Text style={s.txnAmount}>+৳{sale.total.toFixed(0)}</Text>
              </View>
            ))
          )}
        </View>

        {/* ── Quick actions ── */}
        <Text style={s.sectionTitle}>Quick Actions</Text>
        <View style={s.qaRow}>
          {[
            { icon: 'scan-outline' as const,        label: 'Scan',      bg: PURPLE_BG, color: PURPLE, route: '/(seller)/pos' },
            { icon: 'add-circle-outline' as const,  label: 'New Sale',  bg: '#E8F8F5', color: TEAL,   route: '/(seller)/pos' },
            { icon: 'cube-outline' as const,        label: 'Inventory', bg: '#FFF8E6', color: AMBER,  route: '/(seller)/inventory' },
            { icon: 'settings-outline' as const,    label: 'Settings',  bg: '#FFF0F0', color: CORAL,  route: '/(seller)/settings' },
          ].map(a => (
            <TouchableOpacity
              key={a.label}
              style={s.qaBtn}
              onPress={() => router.push(a.route as any)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={a.label}
            >
              <View style={[s.qaIcon, { backgroundColor: a.bg }]}>
                <Ionicons name={a.icon} size={20} color={a.color} />
              </View>
              <Text style={s.qaLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  content: { paddingHorizontal: 18, gap: 18 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center',
    shadowColor: PURPLE, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  avatarText: { color: WHITE, fontWeight: '700', fontSize: 18 },
  greeting: { fontSize: 12, color: SLATE, fontWeight: '500' },
  userName: { fontSize: 20, fontWeight: '700', color: INK, letterSpacing: -0.4 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: WHITE, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 8,
    shadowColor: '#7B61FF', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  headerBtnText: { fontSize: 13, fontWeight: '600', color: INK_SOFT },
  notifBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center',
    position: 'relative',
    shadowColor: '#7B61FF', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  notifDot: {
    position: 'absolute', top: 10, right: 10,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: CORAL, borderWidth: 2, borderColor: WHITE, zIndex: 1,
  },

  // Stat grid
  grid: { gap: 12 },
  gridRow: { flexDirection: 'row', gap: 12 },

  // Section
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: INK, letterSpacing: -0.3 },
  sectionLink: { fontSize: 13, color: PURPLE, fontWeight: '600' },

  // Transactions
  txnCard: {
    backgroundColor: WHITE, borderRadius: 20, overflow: 'hidden',
    ...T.shadowSm,
  },
  txnRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 13, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: BG,
  },
  txnIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: PURPLE_BG, alignItems: 'center', justifyContent: 'center',
  },
  txnName: { fontSize: 13, fontWeight: '600', color: INK },
  txnMeta: { fontSize: 11, color: SLATE, marginTop: 2 },
  txnAmount: { fontSize: 14, fontWeight: '700', color: GREEN },

  // Empty
  empty: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyTitle: { fontSize: 14, fontWeight: '600', color: INK_SOFT },
  emptySub: { fontSize: 12, color: SLATE },

  // Quick actions
  qaRow: { flexDirection: 'row', gap: 10 },
  qaBtn: {
    flex: 1, backgroundColor: WHITE, borderRadius: 18,
    paddingVertical: 14, alignItems: 'center', gap: 8,
    shadowColor: '#7B61FF', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  qaIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  qaLabel: { fontSize: 11, fontWeight: '600', color: INK_SOFT, textAlign: 'center' },
});
