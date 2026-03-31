import { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Animated, FlatList,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T } from '@/lib/theme';

const { width: W } = Dimensions.get('window');

interface Slide {
  key: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconBg: string;
  title: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    key: 'scan',
    icon: 'scan-outline',
    iconBg: T.primaryBg,
    title: 'Scan & Sell Instantly',
    body: 'Scan any product barcode to add it to your cart. Complete sales in seconds with our lightning-fast POS.',
  },
  {
    key: 'inventory',
    icon: 'cube-outline',
    iconBg: T.infoBg,
    title: 'Smart Inventory Control',
    body: 'Track stock levels in real time. Get low-stock alerts before you run out and never miss a sale.',
  },
  {
    key: 'analytics',
    icon: 'bar-chart-outline',
    iconBg: T.successBg,
    title: 'Insights That Drive Growth',
    body: 'See your top products, daily revenue, and sales trends at a glance. Make smarter decisions every day.',
  },
];

interface OnboardingProps {
  onDone: () => void;
}

export default function Onboarding({ onDone }: OnboardingProps) {
  const [index, setIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  const goNext = () => {
    if (index < SLIDES.length - 1) {
      const next = index + 1;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setIndex(next);
    } else {
      onDone();
    }
  };

  const isLast = index === SLIDES.length - 1;

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      {/* Skip */}
      <TouchableOpacity
        style={[s.skip, { top: insets.top + 16 }]}
        onPress={onDone}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={s.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <Animated.FlatList
        ref={listRef as any}
        data={SLIDES}
        keyExtractor={item => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        renderItem={({ item }) => (
          <View style={[s.slide, { width: W }]}>
            {/* Illustration area */}
            <View style={s.illustrationWrap}>
              <View style={[s.illustrationOuter, { backgroundColor: item.iconBg }]}>
                <View style={s.illustrationInner}>
                  <Ionicons name={item.icon} size={56} color={T.primary} />
                </View>
              </View>
              {/* Decorative dots */}
              <View style={[s.dot, s.dotTL]} />
              <View style={[s.dot, s.dotBR]} />
              <View style={[s.dotSm, s.dotSmTR]} />
            </View>

            {/* Text */}
            <View style={s.textWrap}>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.body}>{item.body}</Text>
            </View>
          </View>
        )}
      />

      {/* Bottom controls */}
      <View style={[s.bottom, { paddingBottom: insets.bottom + 24 }]}>
        {/* Dots */}
        <View style={s.dots}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * W, i * W, (i + 1) * W];
            const dotW = scrollX.interpolate({
              inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp',
            });
            const dotOp = scrollX.interpolate({
              inputRange, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i}
                style={[s.dotIndicator, { width: dotW, opacity: dotOp }]}
              />
            );
          })}
        </View>

        {/* CTA */}
        <TouchableOpacity style={s.btn} onPress={goNext} activeOpacity={0.85}>
          <Text style={s.btnText}>{isLast ? 'Get Started' : 'Next'}</Text>
          <Ionicons name={isLast ? 'checkmark' : 'arrow-forward'} size={18} color={T.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },
  skip: {
    position: 'absolute', right: 20, zIndex: 10,
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: T.white, borderRadius: T.r.full,
    ...T.shadowSm,
  },
  skipText: { fontSize: 13, fontWeight: '600', color: T.slate },

  slide: { alignItems: 'center', paddingTop: 80 },

  illustrationWrap: { position: 'relative', marginBottom: 48 },
  illustrationOuter: {
    width: 200, height: 200, borderRadius: 60,
    alignItems: 'center', justifyContent: 'center',
  },
  illustrationInner: {
    width: 120, height: 120, borderRadius: 36,
    backgroundColor: T.white, alignItems: 'center', justifyContent: 'center',
    ...T.shadowMd,
  },
  dot: { position: 'absolute', borderRadius: 999, backgroundColor: T.primary, opacity: 0.15 },
  dotTL: { width: 40, height: 40, top: -10, left: -10 },
  dotBR: { width: 28, height: 28, bottom: -8, right: -8 },
  dotSm: { position: 'absolute', borderRadius: 999, backgroundColor: T.primaryMid, opacity: 0.25 },
  dotSmTR: { width: 16, height: 16, top: 10, right: -16 },

  textWrap: { paddingHorizontal: 36, alignItems: 'center' },
  title: {
    fontSize: 26, fontWeight: '800', color: T.ink,
    textAlign: 'center', letterSpacing: -0.5, marginBottom: 14,
  },
  body: {
    fontSize: 15, color: T.slate, textAlign: 'center',
    lineHeight: 23, fontWeight: '400',
  },

  bottom: { paddingHorizontal: 24, gap: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dotIndicator: {
    height: 8, borderRadius: 4, backgroundColor: T.primary,
  },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: T.primary, borderRadius: T.r.lg, height: 56,
    ...T.shadowMd,
  },
  btnText: { fontSize: 16, fontWeight: '700', color: T.white },
});
