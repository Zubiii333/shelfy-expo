import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { T } from '@/lib/theme';

interface SplashProps {
  onDone: () => void;
}

export default function SplashScreen({ onDone }: SplashProps) {
  const scale   = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const textY   = useRef(new Animated.Value(20)).current;
  const textOp  = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.4)).current;
  const ringOp  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Icon pops in
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      // Ring expands
      Animated.parallel([
        Animated.spring(ringScale, { toValue: 1, tension: 40, friction: 8, useNativeDriver: true }),
        Animated.timing(ringOp, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]),
      // Text slides up
      Animated.parallel([
        Animated.spring(textY, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(textOp, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      // Hold
      Animated.delay(700),
      // Fade out everything
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(textOp, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(ringOp, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]),
    ]).start(() => onDone());
  }, []);

  return (
    <View style={s.root}>
      <StatusBar style="light" />

      {/* Decorative blobs */}
      <View style={[s.blob, s.blobTL]} />
      <View style={[s.blob, s.blobBR]} />

      {/* Ring pulse */}
      <Animated.View style={[s.ring, { transform: [{ scale: ringScale }], opacity: ringOp }]} />

      {/* Icon */}
      <Animated.View style={[s.iconWrap, { transform: [{ scale }], opacity }]}>
        <Ionicons name="storefront" size={44} color={T.white} />
      </Animated.View>

      {/* Wordmark */}
      <Animated.View style={{ transform: [{ translateY: textY }], opacity: textOp, alignItems: 'center', marginTop: 24 }}>
        <Text style={s.wordmark}>Shelfy</Text>
        <Text style={s.tagline}>Smart Inventory · Fast Sales</Text>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: T.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  blob: {
    position: 'absolute', borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  blobTL: { width: 280, height: 280, top: -80, left: -80 },
  blobBR: { width: 220, height: 220, bottom: -60, right: -60 },
  ring: {
    position: 'absolute',
    width: 180, height: 180, borderRadius: 90,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)',
  },
  iconWrap: {
    width: 96, height: 96, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)',
  },
  wordmark: {
    fontSize: 36, fontWeight: '800', color: T.white,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 13, color: 'rgba(255,255,255,0.65)',
    fontWeight: '500', marginTop: 6, letterSpacing: 0.3,
  },
});
