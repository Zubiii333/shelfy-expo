import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useField, validators } from '@/lib/useField';
import { FieldInput } from '@/components/FieldInput';
import { apiClient, ApiError } from '@/lib/apiClient';
import { T } from '@/lib/theme';

interface ProfileData {
  user: { id: string; name: string; phone: string; role: string };
  shop: { id: string; name: string; address: string | null } | null;
}

export default function StoreProfileScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>();

  const shopName    = useField('', validators.combine(validators.required('Shop name'), validators.minLength(2, 'Shop name')), true);
  const shopAddress = useField('');

  useEffect(() => {
    apiClient.get<ProfileData>('/seller/profile')
      .then(data => {
        shopName.onChange(data.shop?.name ?? '');
        shopAddress.onChange(data.shop?.address ?? '');
      })
      .catch(() => setServerError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    shopName.onBlur();
    const err = validators.combine(validators.required('Shop name'), validators.minLength(2, 'Shop name'))(shopName.value);
    shopName.setError(err);
    if (err) return;

    setSaving(true);
    setServerError(undefined);
    setSuccess(false);
    try {
      await apiClient.patch('/seller/profile/shop', {
        name: shopName.value.trim(),
        address: shopAddress.value.trim() || undefined,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    } catch (e: any) {
      if (e instanceof ApiError && e.fieldErrors) {
        shopName.setError(e.getFieldError('name'));
      } else {
        setServerError(e.message || 'Failed to save');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior="padding" keyboardVerticalOffset={0}>
      <StatusBar style="dark" />
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={22} color={T.ink} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Store Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={T.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {serverError && (
            <View style={s.errorBanner}>
              <Ionicons name="alert-circle-outline" size={15} color={T.danger} />
              <Text style={s.errorText}>{serverError}</Text>
            </View>
          )}
          {success && (
            <View style={s.successBanner}>
              <Ionicons name="checkmark-circle-outline" size={15} color={T.success} />
              <Text style={s.successText}>Store profile saved</Text>
            </View>
          )}

          <Text style={s.sectionLabel}>STORE DETAILS</Text>
          <View style={s.card}>
            <FieldInput field={shopName} label="Shop Name" required icon="storefront-outline"
              placeholder="e.g. Ahmed General Store" autoCapitalize="words" returnKeyType="next" showSuccess />
            <FieldInput field={shopAddress} label="Address" icon="location-outline"
              placeholder="e.g. 12 Main Road, Dhaka" autoCapitalize="sentences"
              returnKeyType="done" onSubmitEditing={handleSave}
              helper="Helps customers find your store" />
          </View>

          <TouchableOpacity style={[s.saveBtn, saving && s.saveBtnDisabled]} onPress={handleSave} disabled={saving} activeOpacity={0.85}>
            {saving ? <ActivityIndicator color={T.white} size="small" /> : (
              <>
                <Ionicons name="checkmark-circle" size={20} color={T.white} />
                <Text style={s.saveBtnText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 14, backgroundColor: T.white, borderBottomWidth: 1, borderBottomColor: T.silver },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: T.surface, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: T.ink, letterSpacing: -0.3 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.dangerBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD0' },
  errorText: { flex: 1, fontSize: 13, color: T.danger, fontWeight: '500' },
  successBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.successBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#A7F3D0' },
  successText: { flex: 1, fontSize: 13, color: T.success, fontWeight: '500' },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: T.slate, letterSpacing: 1.2, marginBottom: 10, marginLeft: 4 },
  card: { backgroundColor: T.white, borderRadius: 18, borderWidth: 1, borderColor: T.silver, padding: 16, marginBottom: 24 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: T.primary, borderRadius: 16, height: 56, shadowColor: T.primary, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: T.white, fontSize: 16, fontWeight: '700' },
});
