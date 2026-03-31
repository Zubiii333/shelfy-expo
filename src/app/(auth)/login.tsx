import {
  View, Text, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, ScrollView,
} from 'react-native';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ApiError } from '@/lib/apiClient';
import { useField, validators } from '@/lib/useField';
import { FieldInput } from '@/components/FieldInput';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { T } from '@/lib/theme';

const CORAL = T.primary;
const INK = T.ink;
const SLATE = T.slate;

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [generalError, setGeneralError] = useState<string | undefined>();
  const { login, isLoading } = useAuth();
  const insets = useSafeAreaInsets();

  const phone = useField('', validators.phone, true);
  const password = useField('', validators.password, true);

  const handleLogin = () => {
    // Force-touch all fields so errors appear
    phone.onBlur();
    password.onBlur();

    const phoneErr = validators.phone(phone.value);
    const passErr = validators.password(password.value);
    phone.setError(phoneErr);
    password.setError(passErr);
    if (phoneErr || passErr) return;

    setGeneralError(undefined);

    login(
      { phone: phone.value.trim(), password: password.value },
      {
        onError: (err) => {
          if (err instanceof ApiError) {
            if (err.statusCode === 401) {
              // Don't reveal which field is wrong — security best practice
              setGeneralError('Incorrect phone number or password. Please try again.');
            } else if (err.fieldErrors) {
              phone.setError(err.getFieldError('phone'));
              password.setError(err.getFieldError('password'));
              if (!err.fieldErrors.phone && !err.fieldErrors.password) {
                setGeneralError(err.message);
              }
            } else {
              setGeneralError(err.message);
            }
          } else {
            setGeneralError('Could not reach the server. Check your connection.');
          }
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[s.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={s.logoWrap}>
          <View style={s.logoIcon}>
            <Ionicons name="storefront" size={32} color="#fff" />
          </View>
          <Text style={s.logoText}>Shelfy</Text>
          <Text style={s.subtitle}>Sign in to your store</Text>
        </View>

        {/* General error banner */}
        {generalError && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={CORAL} />
            <Text style={s.errorBannerText}>{generalError}</Text>
            <TouchableOpacity onPress={() => setGeneralError(undefined)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={16} color={CORAL} />
            </TouchableOpacity>
          </View>
        )}

        {/* Form */}
        <View style={s.form}>
          <FieldInput
            field={phone}
            label="Phone Number"
            required
            icon="call-outline"
            placeholder="e.g. 01712345678"
            keyboardType="phone-pad"
            autoComplete="tel"
            returnKeyType="next"
            showSuccess
          />

          <FieldInput
            field={password}
            label="Password"
            required
            icon="lock-closed-outline"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            rightSlot={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={s.eyeBtn}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={SLATE} />
              </TouchableOpacity>
            }
          />

          <TouchableOpacity
            style={[s.button, isLoading && s.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            <Text style={s.buttonText}>{isLoading ? 'Signing in...' : 'Sign In'}</Text>
          </TouchableOpacity>
        </View>

        <Link href="/register" asChild>
          <TouchableOpacity style={s.footer}>
            <Text style={s.footerText}>Don't have an account? </Text>
            <Text style={s.footerLink}>Register</Text>
          </TouchableOpacity>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },
  container: { flexGrow: 1, paddingHorizontal: 24, justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginBottom: 36 },
  logoIcon: { width: 72, height: 72, borderRadius: 22, backgroundColor: T.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: T.primary, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  logoText: { fontSize: 32, fontWeight: '700', color: T.ink, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: T.slate, marginTop: 6 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.dangerBg, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD0' },
  errorBannerText: { flex: 1, fontSize: 14, color: T.danger, fontWeight: '500' },
  form: { marginBottom: 32 },
  eyeBtn: { padding: 6 },
  button: { backgroundColor: T.primary, borderRadius: 14, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 4, shadowColor: T.primary, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { fontSize: 14, color: T.slate },
  footerLink: { fontSize: 14, color: T.primary, fontWeight: '600' },
});
