import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { FieldState } from '@/lib/useField';
import { T } from '@/lib/theme';

const CORAL  = T.primary;
const INK    = T.ink;
const SLATE  = T.slate;
const SILVER = T.silver;
const GREEN  = T.success;

interface FieldInputProps extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  field: FieldState;
  label?: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  required?: boolean;
  helper?: string;
  /** Show a success checkmark when field is valid and touched */
  showSuccess?: boolean;
  /** Slot rendered on the right side of the input (e.g. scan button, eye toggle) */
  rightSlot?: React.ReactNode;
}

export function FieldInput({
  field,
  label,
  icon,
  required,
  helper,
  showSuccess = false,
  rightSlot,
  ...inputProps
}: FieldInputProps) {
  const hasError = !!field.error;
  const isSuccess = showSuccess && field.touched && !field.error && !!field.value.trim();

  const borderColor = hasError ? CORAL : isSuccess ? GREEN : field.touched ? T.primaryMid : SILVER;
  const bgColor = hasError ? T.dangerBg : T.surface;
  const iconColor = hasError ? CORAL : isSuccess ? GREEN : SLATE;

  return (
    <View style={s.wrap}>
      {label && (
        <Text style={s.label}>
          {label}
          {required && <Text style={s.required}> *</Text>}
        </Text>
      )}

      <View style={[s.inputRow, { borderColor, backgroundColor: bgColor }]}>
        {icon && (
          <Ionicons name={icon} size={17} color={iconColor} style={s.icon} />
        )}

        <TextInput
          style={s.input}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          placeholderTextColor={SLATE}
          {...inputProps}
        />

        {/* Success tick */}
        {isSuccess && !rightSlot && (
          <Ionicons name="checkmark-circle" size={18} color={GREEN} style={s.statusIcon} />
        )}

        {rightSlot}
      </View>

      {/* Error message */}
      {hasError && (
        <View style={s.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color={CORAL} />
          <Text style={s.errorText}>{field.error}</Text>
        </View>
      )}

      {/* Helper text — only when no error */}
      {!hasError && helper && (
        <Text style={s.helperText}>{helper}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: T.inkMid, marginBottom: 7, marginLeft: 2 },
  required: { color: CORAL },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, borderWidth: 1.5,
    paddingHorizontal: 14, height: 54,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: INK, paddingVertical: 0 },
  statusIcon: { marginLeft: 8 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5, marginLeft: 2 },
  errorText: { fontSize: 12, color: CORAL, fontWeight: '500', flex: 1 },
  helperText: { fontSize: 11, color: SLATE, marginTop: 5, marginLeft: 2 },
});
