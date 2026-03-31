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
import { useAuthStore } from '@/stores/authStore';
import { T } from '@/lib/theme';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, setAuth } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>();

  const name = useField(
    user?.name ?? '',
    validators.combine(validators.required('Full name'), validators.minLength(2, 'Name')),
    true,
  );

  // Phone is read-only — shown for reference
  const phone = user?.phone ?? '';

  const handleSave = async () => {
    name.onBlur();
    const err = validators.combine(validators.required('Full name'), validators.minLength(2, 'Name'))(name.value);
    name.setError(err);
    if (err) return;

    setSaving(true);
    setServerError(undefined);
    setSuccess(false);
    try {
      const updated = await apiClient.patch<{ id: string; name: string; phone: string; role: string }>('/seller/profile', {
        name: name.value.trim(),
      });
      // Update the auth store so the header reflects the new name immediately
      if (user) setAuth({ ...user, name: updated.name }, useAuthStore.getState().token!);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    } catch (e: any) {
      if (e instanceof ApiError && e.fieldErrors) {
        name.setError(e.getFieldError('name'));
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
        <Text style={s.headerTitle}>Edit Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{(name.value || user?.name || 'S')[0].toUpperCase()}</Text>
          </View>
        </View>

        {serverError && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={15} color={T.danger} />
            <Text style={s.errorText}>{serverError}</Text>
          </View>
        )}
        {success && (
          <View style={s.successBanner}>
            <Ionicons name="checkmark-circle-outline" size={15} color={T.success} />
            <Text style={s.successText}>Profile updated</Text>
          </View>
        )}

        <Text style={s.sectionLabel}>PERSONAL DETAILS</Text>
        <View style={s.card}>
          <FieldInput field={name} label="Full Name" required icon="person-outline"
            placeholder="e.g. Jubair Ahmed" autoCapitalize="words"
            returnKeyType="done" onSubmitEditing={handleSave} showSuccess />

          {/* Phone — read only */}
          <View style={s.readOnlyWrap}>
            <Text style={s.readOnlyLabel}>Phone Number</Text>
            <View style={s.readOnlyRow}>
              <Ionicons name="call-outline" size={17} color={T.slate} style={{ marginRight: 10 }} />
              <Text style={s.readOnlyValue}>{phone}</Text>
              <View style={s.readOnlyBadge}>
                <Text style={s.readOnlyBadgeText}>Cannot change</Text>
              </View>
            </View>
          </View>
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
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 14, backgroundColor: T.white, borderBottomWidth: 1, borderBottomColor: T.silver },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: T.surface, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: T.ink, letterSpacing: -0.3 },
  content: { padding: 16 },
  avatarWrap: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: T.primary, alignItems: 'center', justifyContent: 'center', shadowColor: T.primary, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  avatarText: { color: T.white, fontWeight: '700', fontSize: 32 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.dangerBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD0' },
  errorText: { flex: 1, fontSize: 13, color: T.danger, fontWeight: '500' },
  successBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.successBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#A7F3D0' },
  successText: { flex: 1, fontSize: 13, color: T.success, fontWeight: '500' },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: T.slate, letterSpacing: 1.2, marginBottom: 10, marginLeft: 4 },
  card: { backgroundColor: T.white, borderRadius: 18, borderWidth: 1, borderColor: T.silver, padding: 16, marginBottom: 24 },
  readOnlyWrap: { marginBottom: 14 },
  readOnlyLabel: { fontSize: 13, fontWeight: '600', color: T.inkMid, marginBottom: 7, marginLeft: 2 },
  readOnlyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.surface, borderRadius: 14, borderWidth: 1.5, borderColor: T.silver, paddingHorizontal: 14, height: 54 },
  readOnlyValue: { flex: 1, fontSize: 15, color: T.slate },
  readOnlyBadge: { backgroundColor: T.silver, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  readOnlyBadgeText: { fontSize: 10, fontWeight: '600', color: T.slate },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: T.primary, borderRadius: 16, height: 56, shadowColor: T.primary, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: T.white, fontSize: 16, fontWeight: '700' },
});
