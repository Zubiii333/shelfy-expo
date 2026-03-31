import {
  View, Text, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, ScrollView, Animated,
} from 'react-native';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ApiError } from '@/lib/apiClient';
import { useField, validators } from '@/lib/useField';
import { FieldInput } from '@/components/FieldInput';
import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { T } from '@/lib/theme';

// ─── Password strength ────────────────────────────────────────────────────────
function strengthOf(pw: string): { score: 0|1|2|3; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: T.silver };
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) || /\d/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) s++;
  const map: Record<number, { label: string; color: string }> = {
    1: { label: 'Weak',   color: T.danger  },
    2: { label: 'Fair',   color: T.warning },
    3: { label: 'Strong', color: T.success },
  };
  return { score: s as 0|1|2|3, ...(map[s] ?? { label: '', color: T.silver }) };
}

function PasswordStrengthBar({ password }: { password: string }) {
  const { score, label, color } = strengthOf(password);
  if (!password) return null;
  return (
    <View style={ps.wrap}>
      <View style={ps.bars}>
        {[1, 2, 3].map(i => (
          <View key={i} style={[ps.bar, { backgroundColor: i <= score ? color : T.silver }]} />
        ))}
      </View>
      <Text style={[ps.label, { color }]}>{label}</Text>
    </View>
  );
}
const ps = StyleSheet.create({
  wrap:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, marginLeft: 2 },
  bars:  { flexDirection: 'row', gap: 4, flex: 1 },
  bar:   { flex: 1, height: 4, borderRadius: 2 },
  label: { fontSize: 11, fontWeight: '700', minWidth: 40, textAlign: 'right' },
});

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <View style={sd.row}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[sd.dot, i < step && sd.dotDone, i === step - 1 && sd.dotActive]} />
      ))}
    </View>
  );
}
const sd = StyleSheet.create({
  row:       { flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 28 },
  dot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: T.silver },
  dotDone:   { backgroundColor: T.primaryMid },
  dotActive: { width: 24, backgroundColor: T.primary },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function RegisterScreen() {
  const [step, setStep] = useState(1);           // 1 = account, 2 = shop, 3 = done
  const [role, setRole] = useState<'user' | 'seller'>('seller');
  const [showPassword, setShowPassword] = useState(false);
  const [generalError, setGeneralError] = useState<string | undefined>();
  const { register, isLoading } = useAuth();
  const insets = useSafeAreaInsets();
  const checkScale = useRef(new Animated.Value(0)).current;

  // Step 1 fields
  const name     = useField('', validators.combine(validators.required('Full name'), validators.minLength(2, 'Name')), true);
  const phone    = useField('', validators.phone, true);
  const password = useField('', validators.password, true);

  // Step 2 fields (seller only)
  const shopName    = useField('', validators.combine(validators.required('Shop name'), validators.minLength(2, 'Shop name')), true);
  const shopAddress = useField('');

  // ── Step 1 → 2 ──
  const handleStep1 = () => {
    name.onBlur(); phone.onBlur(); password.onBlur();
    const ne = validators.combine(validators.required('Full name'), validators.minLength(2, 'Name'))(name.value);
    const pe = validators.phone(phone.value);
    const pw = validators.password(password.value);
    name.setError(ne); phone.setError(pe); password.setError(pw);
    if (ne || pe || pw) return;

    if (role === 'seller') {
      setStep(2);
    } else {
      submitRegistration();
    }
  };

  // ── Step 2 → submit ──
  const handleStep2 = () => {
    shopName.onBlur();
    const sne = validators.combine(validators.required('Shop name'), validators.minLength(2, 'Shop name'))(shopName.value);
    shopName.setError(sne);
    if (sne) return;
    submitRegistration();
  };

  const submitRegistration = () => {
    setGeneralError(undefined);
    register(
      {
        name: name.value.trim(),
        phone: phone.value.trim(),
        password: password.value,
        role,
        shop_name: role === 'seller' ? shopName.value.trim() : undefined,
        shop_address: role === 'seller' ? shopAddress.value.trim() || undefined : undefined,
      },
      {
        onSuccess: () => {
          setStep(3);
          Animated.spring(checkScale, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }).start();
        },
        onError: (err) => {
          // If error happens on step 2, go back to step 1 for phone conflicts
          if (err instanceof ApiError) {
            if (err.statusCode === 409) {
              setStep(1);
              phone.setError('This phone number is already registered. Try signing in.');
            } else if (err.fieldErrors) {
              setStep(1);
              name.setError(err.getFieldError('name'));
              phone.setError(err.getFieldError('phone'));
              password.setError(err.getFieldError('password'));
              if (!err.fieldErrors.name && !err.fieldErrors.phone && !err.fieldErrors.password) {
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

  // ── Step 3 — success screen (auth store already set, layout will redirect) ──
  if (step === 3) {
    return (
      <View style={[s.root, { justifyContent: 'center', alignItems: 'center', gap: 20, paddingHorizontal: 32 }]}>
        <StatusBar style="dark" />
        <Animated.View style={[s.checkCircle, { transform: [{ scale: checkScale }] }]}>
          <Ionicons name="checkmark" size={44} color={T.white} />
        </Animated.View>
        <Text style={s.successTitle}>You're all set!</Text>
        <Text style={s.successSub}>
          {role === 'seller'
            ? `${shopName.value.trim()} is ready. Start adding products.`
            : 'Your account is ready. Start shopping.'}
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior="padding" keyboardVerticalOffset={0}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[s.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={s.logoWrap}>
          <View style={s.logoIcon}>
            <Ionicons name="storefront" size={28} color={T.white} />
          </View>
          <Text style={s.logoText}>
            {step === 1 ? 'Create Account' : 'Your Shop'}
          </Text>
          <Text style={s.subtitle}>
            {step === 1 ? 'Set up your Shelfy account' : 'Tell us about your store'}
          </Text>
        </View>

        {/* Step dots */}
        <StepDots step={step} total={role === 'seller' ? 2 : 1} />

        {/* General error */}
        {generalError && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={T.danger} />
            <Text style={s.errorBannerText}>{generalError}</Text>
            <TouchableOpacity onPress={() => setGeneralError(undefined)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={16} color={T.danger} />
            </TouchableOpacity>
          </View>
        )}

        {/* ── STEP 1: Account details ── */}
        {step === 1 && (
          <View style={s.form}>
            {/* Role selector */}
            <View style={s.roleRow}>
              {(['seller', 'user'] as const).map(r => (
                <TouchableOpacity
                  key={r}
                  style={[s.roleBtn, role === r && s.roleBtnActive]}
                  onPress={() => setRole(r)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={r === 'seller' ? 'storefront-outline' : 'person-outline'}
                    size={18}
                    color={role === r ? T.white : T.slate}
                  />
                  <Text style={[s.roleBtnText, role === r && s.roleBtnTextActive]}>
                    {r === 'seller' ? 'Seller' : 'Buyer'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <FieldInput field={name} label="Full Name" required icon="person-outline"
              placeholder="e.g. Jubair Ahmed" autoCapitalize="words" returnKeyType="next" showSuccess />

            <FieldInput field={phone} label="Phone Number" required icon="call-outline"
              placeholder="e.g. 01712345678" keyboardType="phone-pad" returnKeyType="next" showSuccess />

            <View>
              <FieldInput
                field={password} label="Password" required icon="lock-closed-outline"
                placeholder="Min. 6 characters" secureTextEntry={!showPassword}
                returnKeyType="done" onSubmitEditing={handleStep1}
                helper={!password.error ? 'Use letters, numbers and symbols for a stronger password' : undefined}
                rightSlot={
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={s.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={T.slate} />
                  </TouchableOpacity>
                }
              />
              <PasswordStrengthBar password={password.value} />
            </View>

            <TouchableOpacity
              style={[s.button, isLoading && s.buttonDisabled]}
              onPress={handleStep1}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              <Text style={s.buttonText}>
                {role === 'seller' ? 'Continue' : (isLoading ? 'Creating...' : 'Create Account')}
              </Text>
              {role === 'seller' && <Ionicons name="arrow-forward" size={18} color={T.white} />}
            </TouchableOpacity>
          </View>
        )}

        {/* ── STEP 2: Shop details (seller only) ── */}
        {step === 2 && (
          <View style={s.form}>
            <FieldInput field={shopName} label="Shop Name" required icon="storefront-outline"
              placeholder="e.g. Ahmed General Store" autoCapitalize="words" returnKeyType="next" showSuccess />

            <FieldInput field={shopAddress} label="Shop Address" icon="location-outline"
              placeholder="e.g. 12 Main Road, Dhaka" autoCapitalize="sentences"
              returnKeyType="done" onSubmitEditing={handleStep2}
              helper="Optional — helps customers find you" />

            <TouchableOpacity
              style={[s.button, isLoading && s.buttonDisabled]}
              onPress={handleStep2}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              <Text style={s.buttonText}>{isLoading ? 'Creating account...' : 'Create Account'}</Text>
              {!isLoading && <Ionicons name="checkmark" size={18} color={T.white} />}
            </TouchableOpacity>

            <TouchableOpacity style={s.backBtn} onPress={() => setStep(1)}>
              <Ionicons name="arrow-back" size={16} color={T.slate} />
              <Text style={s.backBtnText}>Back</Text>
            </TouchableOpacity>
          </View>
        )}

        <Link href="/login" asChild>
          <TouchableOpacity style={s.footer}>
            <Text style={s.footerText}>Already have an account? </Text>
            <Text style={s.footerLink}>Sign in</Text>
          </TouchableOpacity>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.surface },
  container: { flexGrow: 1, paddingHorizontal: 24, justifyContent: 'center' },

  logoWrap: { alignItems: 'center', marginBottom: 24 },
  logoIcon: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: T.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    shadowColor: T.primary, shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  logoText: { fontSize: 26, fontWeight: '700', color: T.ink, letterSpacing: -0.5 },
  subtitle:  { fontSize: 14, color: T.slate, marginTop: 4 },

  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: T.dangerBg, borderRadius: 12, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: '#FFCDD0',
  },
  errorBannerText: { flex: 1, fontSize: 14, color: T.danger, fontWeight: '500' },

  form: { marginBottom: 24 },

  roleRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  roleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: 14, borderRadius: 14, borderWidth: 1.5,
    borderColor: T.silver, backgroundColor: T.white,
  },
  roleBtnActive:     { backgroundColor: T.primary, borderColor: T.primary },
  roleBtnText:       { fontSize: 14, fontWeight: '600', color: T.slate },
  roleBtnTextActive: { color: T.white },

  eyeBtn: { padding: 6 },

  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: T.primary, borderRadius: 14, height: 56, marginTop: 8,
    shadowColor: T.primary, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: T.white, fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },

  backBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginTop: 14, padding: 10,
  },
  backBtnText: { fontSize: 14, color: T.slate, fontWeight: '500' },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { fontSize: 14, color: T.slate },
  footerLink: { fontSize: 14, color: T.primary, fontWeight: '600' },

  // Step 3 success
  checkCircle: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: T.success, alignItems: 'center', justifyContent: 'center',
    shadowColor: T.success, shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  successTitle: { fontSize: 28, fontWeight: '800', color: T.ink, letterSpacing: -0.5, textAlign: 'center' },
  successSub:   { fontSize: 15, color: T.slate, textAlign: 'center', lineHeight: 22 },
});
