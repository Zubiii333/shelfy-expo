import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Animated,
} from 'react-native';
import { useState, useRef } from 'react';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useField, validators } from '@/lib/useField';
import { FieldInput } from '@/components/FieldInput';
import { useScanBarcode } from '@/features/inventory/hooks/useScanBarcode';
import { ScannerModal } from '@/features/inventory/components/ScannerModal';

import { T } from '@/lib/theme';

const CORAL    = T.primary;
const INK      = T.ink;
const SLATE    = T.slate;
const SILVER   = T.silver;
const SURFACE  = T.surface;
const WHITE    = T.white;
const GREEN    = T.success;
const GREEN_BG = T.successBg;

export default function AddInventoryScreen() {
  const [showScanner, setShowScanner] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>();
  const { addProduct, isLoading } = useScanBarcode();
  const insets = useSafeAreaInsets();
  const submitScale = useRef(new Animated.Value(1)).current;

  const name = useField('', validators.required('Product name'), true);
  const barcode = useField('');
  const price = useField('', validators.price, true);
  const stock = useField('', validators.stock, true);
  const category = useField('');

  const handleScan = (data: string) => {
    barcode.onChange(data);
    setShowScanner(false);
  };

  const handleSubmit = async () => {
    // Touch all required fields
    name.onBlur();
    price.onBlur();
    stock.onBlur();

    const nameErr = validators.required('Product name')(name.value);
    const priceErr = validators.price(price.value);
    const stockErr = validators.stock(stock.value);
    name.setError(nameErr);
    price.setError(priceErr);
    stock.setError(stockErr);
    if (nameErr || priceErr || stockErr) return;

    Animated.sequence([
      Animated.timing(submitScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(submitScale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();

    setServerError(undefined);
    try {
      await addProduct({
        name: name.value.trim(),
        barcode: barcode.value.trim(),
        price: parseFloat(price.value),
        stock: parseInt(stock.value, 10),
      });
      router.back();
    } catch (err: any) {
      setServerError(err.message || 'Failed to add product. Please try again.');
    }
  };

  const isBarcodeSet = !!barcode.value.trim();

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={s.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={22} color={INK} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Add Product</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Server error banner */}
        {serverError && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={CORAL} />
            <Text style={s.errorBannerText}>{serverError}</Text>
            <TouchableOpacity onPress={() => setServerError(undefined)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={16} color={CORAL} />
            </TouchableOpacity>
          </View>
        )}

        <Text style={s.sectionLabel}>PRODUCT DETAILS</Text>

        <View style={s.card}>
          <FieldInput
            field={name}
            label="Product Name"
            required
            icon="cube-outline"
            placeholder="e.g. Rice 5KG"
            returnKeyType="next"
            showSuccess
          />

          {/* Barcode with inline scan button */}
          <FieldInput
            field={barcode}
            label="Barcode"
            icon="barcode-outline"
            placeholder="Scan or enter manually"
            returnKeyType="next"
            helper="Optional — tap the scan icon to use camera"
            rightSlot={
              <TouchableOpacity
                onPress={() => setShowScanner(true)}
                style={[s.scanBtn, isBarcodeSet && s.scanBtnActive]}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="scan" size={18} color={isBarcodeSet ? GREEN : CORAL} />
              </TouchableOpacity>
            }
          />
          {isBarcodeSet && (
            <View style={s.scannedBadge}>
              <Ionicons name="checkmark-circle" size={13} color={GREEN} />
              <Text style={s.scannedBadgeText}>Barcode set</Text>
            </View>
          )}

          <FieldInput
            field={price}
            label="Price (৳)"
            required
            icon="pricetag-outline"
            placeholder="0.00"
            keyboardType="numeric"
            returnKeyType="next"
            showSuccess
          />

          <FieldInput
            field={stock}
            label="Stock Quantity"
            required
            icon="layers-outline"
            placeholder="0"
            keyboardType="numeric"
            returnKeyType="next"
            showSuccess
          />

          <FieldInput
            field={category}
            label="Category"
            icon="grid-outline"
            placeholder="e.g. Grains, Dairy, Beverages"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            helper="Optional"
          />
        </View>

        <Animated.View style={{ transform: [{ scale: submitScale }] }}>
          <TouchableOpacity
            style={[s.submitBtn, isLoading && s.submitDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
            activeOpacity={0.88}
          >
            {isLoading ? (
              <Text style={s.submitText}>Adding...</Text>
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color={WHITE} />
                <Text style={s.submitText}>Add Product</Text>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>

        <Text style={s.requiredNote}>* Required fields</Text>
      </ScrollView>

      <ScannerModal visible={showScanner} onScan={handleScan} onClose={() => setShowScanner(false)} />
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: SURFACE },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 14,
    backgroundColor: WHITE, borderBottomWidth: 1, borderBottomColor: SILVER,
  },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: SURFACE, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: INK, letterSpacing: -0.3 },
  content: { paddingHorizontal: 16, paddingTop: 20 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF0F0', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD0' },
  errorBannerText: { flex: 1, fontSize: 14, color: CORAL, fontWeight: '500' },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: SLATE, letterSpacing: 1.2, marginBottom: 10, marginLeft: 4 },
  card: { backgroundColor: WHITE, borderRadius: 18, borderWidth: 1, borderColor: SILVER, padding: 16, marginBottom: 24 },
  scanBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF0F0', alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  scanBtnActive: { backgroundColor: GREEN_BG },
  scannedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: -8, marginBottom: 8, marginLeft: 2 },
  scannedBadgeText: { fontSize: 11, fontWeight: '600', color: GREEN },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: T.primary, borderRadius: 16, height: 56, shadowColor: T.primary, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  submitDisabled: { opacity: 0.55 },
  submitText: { color: WHITE, fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
  requiredNote: { fontSize: 11, color: SLATE, textAlign: 'center', marginTop: 14 },
});
