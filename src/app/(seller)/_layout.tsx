import { Tabs, Redirect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';
import { useState, useCallback } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { ScannerModal } from '@/features/inventory/components/ScannerModal';
import { T } from '@/lib/theme';

export default function SellerLayout() {
  const { isAuthenticated, userRole } = useAuthStore();
  const { addItemByBarcode } = useCartStore();
  const router = useRouter();
  const [showQuickScan, setShowQuickScan] = useState(false);

  if (!isAuthenticated || userRole !== 'seller') {
    return <Redirect href="/(auth)/login" />;
  }

  // Called when a barcode is scanned from the nav-bar quick scanner
  const handleQuickScan = useCallback(async (barcode: string) => {
    setShowQuickScan(false);
    await addItemByBarcode(barcode);
    // Navigate to POS so the user sees the item in cart
    router.push('/(seller)/pos');
  }, [addItemByBarcode, router]);

  // "Search Product" button inside the scanner — goes straight to POS manual entry
  const handleSearchProduct = useCallback(() => {
    setShowQuickScan(false);
    router.push('/(seller)/pos');
  }, [router]);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: T.primary,
          tabBarInactiveTintColor: T.slate,
          tabBarStyle: s.tabBar,
          tabBarLabelStyle: s.tabLabel,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="inventory/index"
          options={{
            title: 'Products',
            tabBarIcon: ({ color, size }) => <Ionicons name="cube-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="pos"
          options={{
            title: 'Scan',
            // Intercept the tab press — show camera modal instead of navigating
            tabBarButton: (props) => (
              <View style={s.scanBtnWrap}>
                <View
                  style={s.scanBtn}
                  // Use onTouchEnd so it fires reliably on Android too
                  onTouchEnd={() => setShowQuickScan(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Quick scan"
                >
                  <Ionicons name="scan-outline" size={22} color={T.white} />
                </View>
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: 'Stats',
            tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen name="inventory/add" options={{ href: null }} />
        <Tabs.Screen name="store-profile" options={{ href: null }} />
        <Tabs.Screen name="edit-profile" options={{ href: null }} />
        <Tabs.Screen name="change-password" options={{ href: null }} />
      </Tabs>

      {/* Quick-scan camera — shown when nav-bar scan button is pressed */}
      <ScannerModal
        visible={showQuickScan}
        onScan={handleQuickScan}
        onClose={() => setShowQuickScan(false)}
        bottomAction={{
          label: 'Search Product',
          icon: 'search-outline',
          onPress: handleSearchProduct,
        }}
      />
    </>
  );
}

const s = StyleSheet.create({
  tabBar: {
    backgroundColor: T.white,
    borderTopColor: T.silver,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 20,
    paddingTop: 10,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  // Wrapper fills the tab slot so touch area is correct
  scanBtnWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanBtn: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: T.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    shadowColor: T.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
});
