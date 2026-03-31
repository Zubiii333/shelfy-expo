import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useField, validators } from '@/lib/useField';
import { FieldInput } from '@/components/FieldInput';
import { apiClient, ApiError } from '@/lib/apiClient';
import { T } from '@/lib/theme';

export default function ChangePasswordScreen() {
  const insets = useSafeAreaInsets();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>();

  const current = useField('', validators.required('Current password'), true);
  const newPw    = useField('', validators.password, true);
  const confirm  = useField('', (v) => {
    if (!v) return 'Please confirm your new password';
    if (v !== newPw.value) return 'Passwords do not match';
    return undefined;
  }, true);

  const handleSave = async () => {
    current.onBlur(); newPw.onBlur(); confirm.onBlur();
    const ce = validators.required('Current password')(current.value);
    const ne = validators.password(newPw.value);
    const co = confirm.value !== newPw.value ? 'Passwords do not match' : (!confirm.value ? 'Please confirm your new password' : undefined);
    current.setError(ce); newPw.setError(ne); confirm.setError(co);
    if (ce || ne || co) return;

    setSaving(true);
    setServerError(undefined);
    setSuccess(false);
    try {
      await apiClient.post('/seller/profile/change-password', {
        current_password: current.value,
        new_password: newPw.value,
      });
      setSuccess(true);
      current.reset(); newPw.reset(); confirm.reset();
    } catch (e: any) {
      if (e instanceof ApiError) {
        if (e.statusCode === 401) {
          current.setError('Current password is incorrect');
        } else if (e.fieldErrors) {
          current.setError(e.getFieldError('current_password'));
          newPw.setError(e.getFieldError('new_password'));
        } else {
          setServerError(e.message || 'Failed to change password');
        }
      } else {
        setServerError('Could not reach the server. Check your connection.');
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
        <Text style={s.headerTitle}>Change Password</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {serverError && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={15} color={T.danger} />
            <Text style={s.errorText}>{serverError}</Text>
            <TouchableOpacity onPress={() => setServerError(undefined)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={15} color={T.danger} />
            </TouchableOpacity>
          </View>
        )}
        {success && (
          <View style={s.successBanner}>
            <Ionicons name="checkmark-circle-outline" size={15} color={T.success} />
            <Text style={s.successText}>Password changed successfully</Text>
          </View>
        )}

        <Text style={s.sectionLabel}>UPDATE PASSWORD</Text>
        <View style={s.card}>
          <FieldInput field={current} label="Current Password" required icon="lock-closed-outline"
            placeholder="Enter current password" secureTextEntry={!showCurrent}
            returnKeyType="next"
            rightSlot={
              <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)} style={s.eyeBtn}>
                <Ionicons name={showCurrent ? 'eye-off-outline' : 'eye-outline'} size={18} color={T.slate} />
              </TouchableOpacity>
            }
          />
          <FieldInput field={newPw} label="New Password" required icon="lock-open-outline"
            placeholder="Min. 6 characters" secureTextEntry={!showNew}
            returnKeyType="next"
            helper={!newPw.error ? 'Use letters, numbers and symbols' : undefined}
            rightSlot={
              <TouchableOpacity onPress={() => setShowNew(!showNew)} style={s.eyeBtn}>
                <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={18} color={T.slate} />
              </TouchableOpacity>
            }
          />
          <FieldInput field={confirm} label="Confirm New Password" required icon="shield-checkmark-outline"
            placeholder="Re-enter new password" secureTextEntry={!showConfirm}
            returnKeyType="done" onSubmitEditing={handleSave}
            rightSlot={
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={s.eyeBtn}>
                <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={18} color={T.slate} />
              </TouchableOpacity>
            }
          />
        </View>

        <TouchableOpacity style={[s.saveBtn, saving && s.saveBtnDisabled]} onPress={handleSave} disabled={saving} activeOpacity={0.85}>
          {saving ? <ActivityIndicator color={T.white} size="small" /> : (
            <>
              <Ionicons name="checkmark-circle" size={20} color={T.white} />
              <Text style={s.saveBtnText}>Update Password</Text>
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
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.dangerBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD0' },
  errorText: { flex: 1, fontSize: 13, color: T.danger, fontWeight: '500' },
  successBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.successBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#A7F3D0' },
  successText: { flex: 1, fontSize: 13, color: T.success, fontWeight: '500' },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: T.slate, letterSpacing: 1.2, marginBottom: 10, marginLeft: 4 },
  card: { backgroundColor: T.white, borderRadius: 18, borderWidth: 1, borderColor: T.silver, padding: 16, marginBottom: 24 },
  eyeBtn: { padding: 6 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: T.primary, borderRadius: 16, height: 56, shadowColor: T.primary, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: T.white, fontSize: 16, fontWeight: '700' },
});
