import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { useState, useCallback, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCartStore } from '@/stores/cartStore';
import { ScannerModal } from '@/features/inventory/components/ScannerModal';
import { apiClient } from '@/lib/apiClient';
import { StatusBar } from 'expo-status-bar';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '@/hooks/useDebounce';

import { T } from '@/lib/theme';

// ─── Tokens ───────────────────────────────────────────────────────────────────
const CORAL       = T.primary;
const CORAL_LIGHT = T.primaryBg;
const INK         = T.ink;
const SLATE       = T.slate;
const SILVER      = T.silver;
const SURFACE     = T.surface;
const WHITE       = T.white;
const GREEN       = T.success;
const AMBER       = T.warning;

type PaymentMethod = 'cash' | 'card' | 'mobile';

interface InventoryItem {
  id: string;
  product_id: string;
  name: string;
  barcode?: string;
  category: string;
  price: number;
  stock: number;
}

// ─── Manual Entry Modal ───────────────────────────────────────────────────────
function ManualEntryModal({
  visible,
  onClose,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  onAdd: (item: InventoryItem) => void;
}) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  const inputRef = useRef<TextInput>(null);

  const { data: results = [], isFetching } = useQuery({
    queryKey: ['inventory-search', debouncedQuery],
    queryFn: () =>
      apiClient.get<InventoryItem[]>(
        `/seller/inventory/search?q=${encodeURIComponent(debouncedQuery)}`
      ),
    enabled: visible && debouncedQuery.length > 0,
    staleTime: 10_000,
  });

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const handleAdd = (item: InventoryItem) => {
    onAdd(item);
    handleClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView style={ms.overlay} behavior="padding">
        <View style={ms.sheet}>
          <View style={ms.handle} />

          <View style={ms.sheetHeader}>
            <Text style={ms.sheetTitle}>Add Item Manually</Text>
            <TouchableOpacity
              onPress={handleClose}
              style={ms.closeBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={20} color={INK} />
            </TouchableOpacity>
          </View>

          <View style={ms.searchWrap}>
            <Ionicons name="search-outline" size={18} color={SLATE} style={ms.searchIcon} />
            <TextInput
              ref={inputRef}
              style={ms.searchInput}
              placeholder="Search by name, barcode or category..."
              placeholderTextColor={SLATE}
              value={query}
              onChangeText={setQuery}
              autoFocus
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
            {isFetching && (
              <ActivityIndicator size="small" color={CORAL} style={{ marginLeft: 8 }} />
            )}
          </View>

          <FlatList
            data={results}
            keyExtractor={(item) => item.product_id}
            style={ms.list}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={ms.resultRow}
                onPress={() => handleAdd(item)}
                activeOpacity={0.75}
              >
                <View style={ms.resultIcon}>
                  <Ionicons name="cube-outline" size={18} color={CORAL} />
                </View>
                <View style={ms.resultInfo}>
                  <Text style={ms.resultName} numberOfLines={1}>{item.name}</Text>
                  <View style={ms.resultMeta}>
                    <Text style={ms.resultSub}>{item.barcode || item.category}</Text>
                    <View style={[ms.stockBadge, item.stock <= 5 && ms.stockBadgeLow]}>
                      <Text style={[ms.stockText, item.stock <= 5 && ms.stockTextLow]}>
                        {item.stock} left
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={ms.resultRight}>
                  <Text style={ms.resultPrice}>৳{item.price.toFixed(0)}</Text>
                  <View style={ms.addIconBtn}>
                    <Ionicons name="add" size={16} color={WHITE} />
                  </View>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              !isFetching ? (
                <View style={ms.emptyWrap}>
                  <Ionicons name="search-outline" size={40} color={SILVER} />
                  <Text style={ms.emptyText}>
                    {query ? 'No products found' : 'Start typing to search inventory'}
                  </Text>
                </View>
              ) : null
            }
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── POS Screen ───────────────────────────────────────────────────────────────
export default function POSScreen() {
  const [showScanner, setShowScanner] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [cashAmount, setCashAmount] = useState('');
  const [cashError, setCashError] = useState<string | undefined>();
  const [checkoutError, setCheckoutError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const { items, addItemByBarcode, addItemDirect, removeItem, updateQuantity, total, clearCart } =
    useCartStore();
  const insets = useSafeAreaInsets();

  const handleScan = useCallback(
    async (barcode: string) => {
      setShowScanner(false);
      setScanError(null);
      const result = await addItemByBarcode(barcode);
      if (result.error) setScanError(result.error);
    },
    [addItemByBarcode]
  );

  const handleManualAdd = useCallback(
    (item: InventoryItem) => {
      addItemDirect({
        id: item.product_id,
        product_id: item.product_id,
        name: item.name,
        price: item.price,
        barcode: item.barcode,
      });
    },
    [addItemDirect]
  );

  const handleCheckout = async () => {
    const paid = parseFloat(cashAmount) || 0;

    if (paymentMethod === 'cash') {
      if (!cashAmount.trim()) {
        setCashError('Enter the cash amount received');
        return;
      }
      if (isNaN(paid) || paid <= 0) {
        setCashError('Enter a valid amount');
        return;
      }
      if (paid < total) {
        setCashError(`Amount is ৳${(total - paid).toFixed(2)} short`);
        return;
      }
    }

    setCashError(undefined);
    setCheckoutError(undefined);
    setIsSubmitting(true);
    try {
      const res = await apiClient.post<{ sale: any; change: number }>('/seller/pos/sale', {
        items: items.map((i) => ({
          product_id: i.product_id,
          name: i.name,
          barcode: i.barcode,
          price: i.price,
          quantity: i.quantity,
          discount: i.discount,
        })),
        discount: 0,
        payment_method: paymentMethod,
        payment_amount: paymentMethod === 'cash' ? paid : total,
      });
      clearCart();
      setShowPayment(false);
      setCashAmount('');
      Alert.alert(
        'Sale Complete',
        paymentMethod === 'cash' ? `Change: ৳${res.change.toFixed(2)}` : 'Payment received'
      );
    } catch (err: any) {
      setCheckoutError(err.message || 'Sale failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const change =
    cashAmount && parseFloat(cashAmount) >= total ? parseFloat(cashAmount) - total : null;

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <Text style={s.headerTitle}>Point of Sale</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={clearCart} style={s.clearBtn}>
            <Text style={s.clearBtnText}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Scan + Manual row */}
      <View style={s.addRow}>
        <TouchableOpacity
          style={s.scanBtn}
          onPress={() => setShowScanner(true)}
          activeOpacity={0.85}
        >
          <View style={s.scanBtnIcon}>
            <Ionicons name="scan-outline" size={20} color={WHITE} />
          </View>
          <Text style={s.scanBtnText}>Scan Barcode</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.manualBtn}
          onPress={() => setShowManual(true)}
          activeOpacity={0.85}
        >
          <View style={s.manualBtnIcon}>
            <Ionicons name="list-outline" size={20} color={CORAL} />
          </View>
          <Text style={s.manualBtnText}>Manual Entry</Text>
        </TouchableOpacity>
      </View>

      {/* Error banner */}
      {scanError && (
        <View style={s.errorBanner}>
          <Ionicons name="warning-outline" size={15} color={CORAL} />
          <Text style={s.errorText} numberOfLines={2}>{scanError}</Text>
          <TouchableOpacity
            onPress={() => setScanError(null)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={16} color={CORAL} />
          </TouchableOpacity>
        </View>
      )}

      {/* Cart */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        style={s.list}
        contentContainerStyle={s.listContent}
        renderItem={({ item }) => (
          <View style={s.cartItem}>
            <View style={s.itemIcon}>
              <Ionicons name="cube-outline" size={17} color={CORAL} />
            </View>
            <View style={s.itemInfo}>
              <Text style={s.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={s.itemPrice}>৳{item.price.toFixed(0)} each</Text>
            </View>
            <View style={s.qtyRow}>
              <TouchableOpacity
                onPress={() => updateQuantity(item.id, item.quantity - 1)}
                style={s.qtyBtn}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons name="remove" size={14} color={INK} />
              </TouchableOpacity>
              <Text style={s.qtyText}>{item.quantity}</Text>
              <TouchableOpacity
                onPress={() => updateQuantity(item.id, item.quantity + 1)}
                style={s.qtyBtn}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons name="add" size={14} color={INK} />
              </TouchableOpacity>
            </View>
            <Text style={s.itemTotal}>৳{(item.price * item.quantity).toFixed(0)}</Text>
            <TouchableOpacity
              onPress={() => removeItem(item.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={20} color={SILVER} />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={s.emptyWrap}>
            <Ionicons name="cart-outline" size={56} color={SILVER} />
            <Text style={s.emptyTitle}>Cart is empty</Text>
            <Text style={s.emptySub}>Scan a barcode or add items manually</Text>
          </View>
        }
      />

      {/* Footer */}
      <View style={[s.footer, { paddingBottom: insets.bottom + 16 }]}>
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>
            {items.length} item{items.length !== 1 ? 's' : ''}
          </Text>
          <Text style={s.totalValue}>৳{total.toFixed(0)}</Text>
        </View>
        <TouchableOpacity
          style={[s.checkoutBtn, items.length === 0 && s.checkoutDisabled]}
          onPress={() => setShowPayment(true)}
          disabled={items.length === 0}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle-outline" size={20} color={WHITE} />
          <Text style={s.checkoutBtnText}>Complete Sale</Text>
        </TouchableOpacity>
      </View>

      {/* Scanner modal */}
      <ScannerModal
        visible={showScanner}
        onScan={handleScan}
        onClose={() => setShowScanner(false)}
      />

      {/* Manual entry modal */}
      <ManualEntryModal
        visible={showManual}
        onClose={() => setShowManual(false)}
        onAdd={handleManualAdd}
      />

      {/* Payment sheet */}
      <Modal
        visible={showPayment}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPayment(false)}
      >
        <KeyboardAvoidingView
          style={s.modalOverlay}
          behavior="padding"
        >
          <ScrollView
            contentContainerStyle={s.modalScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={s.modalSheet}>
              <View style={s.modalHandle} />
              <Text style={s.modalTitle}>Payment</Text>

              {/* Checkout error banner */}
              {checkoutError && (
                <View style={s.checkoutErrorBanner}>
                  <Ionicons name="alert-circle-outline" size={15} color={CORAL} />
                  <Text style={s.checkoutErrorText}>{checkoutError}</Text>
                  <TouchableOpacity onPress={() => setCheckoutError(undefined)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="close" size={15} color={CORAL} />
                  </TouchableOpacity>
                </View>
              )}

              <View style={s.methodRow}>
                {(['cash', 'card', 'mobile'] as PaymentMethod[]).map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[s.methodBtn, paymentMethod === m && s.methodBtnActive]}
                    onPress={() => setPaymentMethod(m)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={
                        m === 'cash'
                          ? 'cash-outline'
                          : m === 'card'
                          ? 'card-outline'
                          : 'phone-portrait-outline'
                      }
                      size={18}
                      color={paymentMethod === m ? WHITE : SLATE}
                    />
                    <Text style={[s.methodText, paymentMethod === m && s.methodTextActive]}>
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={s.amountDue}>
                <Text style={s.amountDueLabel}>Amount Due</Text>
                <Text style={s.amountDueValue}>৳{total.toFixed(2)}</Text>
              </View>

              {paymentMethod === 'cash' && (
                <View style={s.cashWrap}>
                  <Text style={s.cashLabel}>Cash Received</Text>
                  <View style={[s.cashInput, !!cashError && s.cashInputError]}>
                    <Text style={s.cashCurrency}>৳</Text>
                    <TextInput
                      style={s.cashField}
                      value={cashAmount}
                      onChangeText={(v) => { setCashAmount(v); setCashError(undefined); }}
                      keyboardType="numeric"
                      placeholder={total.toFixed(2)}
                      placeholderTextColor={SLATE}
                      autoFocus
                    />
                  </View>
                  {cashError ? (
                    <View style={s.cashErrorRow}>
                      <Ionicons name="alert-circle-outline" size={13} color={CORAL} />
                      <Text style={s.cashErrorText}>{cashError}</Text>
                    </View>
                  ) : change !== null ? (
                    <View style={s.changeRow}>
                      <Ionicons name="arrow-undo-outline" size={14} color={GREEN} />
                      <Text style={s.changeText}>Change: ৳{change.toFixed(2)}</Text>
                    </View>
                  ) : null}
                </View>
              )}

              <TouchableOpacity
                style={[s.confirmBtn, isSubmitting && s.confirmDisabled]}
                onPress={handleCheckout}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={WHITE} />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color={WHITE} />
                    <Text style={s.confirmBtnText}>Confirm Payment</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={s.cancelBtn} onPress={() => setShowPayment(false)}>
                <Text style={s.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: SURFACE },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 14,
    backgroundColor: WHITE, borderBottomWidth: 1, borderBottomColor: SILVER,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: INK },
  clearBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: CORAL_LIGHT },
  clearBtnText: { fontSize: 13, fontWeight: '600', color: CORAL },
  addRow: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginTop: 14, marginBottom: 4 },
  scanBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: CORAL, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 14,
    shadowColor: CORAL, shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  scanBtnIcon: {
    width: 32, height: 32, borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center',
  },
  scanBtnText: { flex: 1, color: WHITE, fontSize: 14, fontWeight: '700' },
  manualBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: WHITE, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 14,
    borderWidth: 1.5, borderColor: SILVER,
  },
  manualBtnIcon: {
    width: 32, height: 32, borderRadius: 9,
    backgroundColor: CORAL_LIGHT, alignItems: 'center', justifyContent: 'center',
  },
  manualBtnText: { flex: 1, color: INK, fontSize: 14, fontWeight: '700' },
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 10,
    backgroundColor: '#FFF0F0', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#FFCDD0',
  },
  errorText: { flex: 1, fontSize: 13, color: CORAL },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 8 },
  cartItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: WHITE, borderRadius: 14, padding: 12,
    shadowColor: INK, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  itemIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: CORAL_LIGHT, alignItems: 'center', justifyContent: 'center',
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '600', color: INK },
  itemPrice: { fontSize: 12, color: SLATE, marginTop: 1 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: SURFACE, borderRadius: 8, padding: 4 },
  qtyBtn: {
    width: 26, height: 26, borderRadius: 7,
    backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 2, elevation: 1,
  },
  qtyText: { fontSize: 14, fontWeight: '700', color: INK, minWidth: 20, textAlign: 'center' },
  itemTotal: { fontSize: 14, fontWeight: '700', color: INK, minWidth: 48, textAlign: 'right' },
  emptyWrap: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: INK },
  emptySub: { fontSize: 13, color: SLATE, textAlign: 'center' },
  footer: { backgroundColor: WHITE, paddingHorizontal: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: SILVER },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  totalLabel: { fontSize: 14, fontWeight: '500', color: SLATE },
  totalValue: { fontSize: 30, fontWeight: '700', color: INK },
  checkoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: T.primary, borderRadius: 16, height: 56,
    shadowColor: T.primary, shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  checkoutDisabled: { opacity: 0.4 },
  checkoutBtnText: { color: WHITE, fontSize: 17, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.48)', justifyContent: 'flex-end' },
  modalScrollContent: { flexGrow: 1, justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: WHITE, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: SILVER, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: INK, marginBottom: 20 },
  methodRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  methodBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    padding: 12, borderRadius: 12, borderWidth: 1.5, borderColor: SILVER, backgroundColor: SURFACE,
  },
  methodBtnActive: { backgroundColor: CORAL, borderColor: CORAL },
  methodText: { fontSize: 13, fontWeight: '600', color: SLATE },
  methodTextActive: { color: WHITE },
  amountDue: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: SURFACE, borderRadius: 14, padding: 16, marginBottom: 16,
  },
  amountDueLabel: { fontSize: 14, color: SLATE, fontWeight: '500' },
  amountDueValue: { fontSize: 24, fontWeight: '700', color: INK },
  cashWrap: { marginBottom: 16 },
  cashLabel: { fontSize: 13, fontWeight: '600', color: INK, marginBottom: 8 },
  cashInput: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: SURFACE, borderRadius: 14, borderWidth: 1, borderColor: SILVER,
    paddingHorizontal: 16, height: 54,
  },
  cashInputError: { borderColor: CORAL, backgroundColor: '#FFF8F8' },
  cashCurrency: { fontSize: 18, fontWeight: '600', color: SLATE, marginRight: 8 },
  cashField: { flex: 1, fontSize: 20, fontWeight: '600', color: INK },
  cashErrorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  cashErrorText: { fontSize: 12, color: CORAL, fontWeight: '500' },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, justifyContent: 'flex-end' },
  changeText: { fontSize: 14, color: GREEN, fontWeight: '600' },
  checkoutErrorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF0F0', borderRadius: 10, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#FFCDD0' },
  checkoutErrorText: { flex: 1, fontSize: 13, color: CORAL, fontWeight: '500' },
  confirmBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: T.primary, borderRadius: 16, height: 56, marginBottom: 12,
    shadowColor: T.primary, shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  confirmDisabled: { opacity: 0.6 },
  confirmBtnText: { color: WHITE, fontSize: 16, fontWeight: '700' },
  cancelBtn: { alignItems: 'center', padding: 14 },
  cancelBtnText: { fontSize: 15, color: SLATE, fontWeight: '500' },
});

const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.48)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: WHITE, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingTop: 12, paddingBottom: 32, maxHeight: '85%',
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: SILVER, alignSelf: 'center', marginBottom: 16 },
  sheetHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, marginBottom: 14,
  },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: INK },
  closeBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: SURFACE, alignItems: 'center', justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 12,
    backgroundColor: SURFACE, borderRadius: 14, borderWidth: 1.5, borderColor: SILVER,
    paddingHorizontal: 14, height: 48,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: INK },
  list: { paddingHorizontal: 16 },
  resultRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: SILVER,
  },
  resultIcon: {
    width: 40, height: 40, borderRadius: 11,
    backgroundColor: CORAL_LIGHT, alignItems: 'center', justifyContent: 'center',
  },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 14, fontWeight: '600', color: INK },
  resultMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  resultSub: { fontSize: 11, color: SLATE },
  stockBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20, backgroundColor: SURFACE },
  stockBadgeLow: { backgroundColor: '#FFF3CD' },
  stockText: { fontSize: 10, fontWeight: '600', color: SLATE },
  stockTextLow: { color: AMBER },
  resultRight: { alignItems: 'flex-end', gap: 6 },
  resultPrice: { fontSize: 15, fontWeight: '700', color: INK },
  addIconBtn: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: CORAL, alignItems: 'center', justifyContent: 'center',
  },
  emptyWrap: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 14, color: SLATE, textAlign: 'center' },
});
