import { useState, useCallback } from 'react';

type Validator = (value: string) => string | undefined;

export interface FieldState {
  value: string;
  error: string | undefined;
  touched: boolean;
  onChange: (v: string) => void;
  onBlur: () => void;
  setError: (msg: string | undefined) => void;
  reset: () => void;
}

/**
 * Single field with validate-on-blur, clear-on-change behaviour.
 * Pass `validateOnChange: true` to also validate while typing (after first blur).
 */
export function useField(
  initial = '',
  validator?: Validator,
  validateOnChange = false,
): FieldState {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | undefined>(undefined);
  const [touched, setTouched] = useState(false);

  const onChange = useCallback(
    (v: string) => {
      setValue(v);
      if (touched && validateOnChange && validator) {
        setError(validator(v));
      } else if (touched) {
        // Clear error as user types after first blur
        setError(undefined);
      }
    },
    [touched, validateOnChange, validator],
  );

  const onBlur = useCallback(() => {
    setTouched(true);
    if (validator) setError(validator(value));
  }, [value, validator]);

  const reset = useCallback(() => {
    setValue(initial);
    setError(undefined);
    setTouched(false);
  }, [initial]);

  return { value, error, touched, onChange, onBlur, setError, reset };
}

// ─── Common validators ────────────────────────────────────────────────────────
export const validators = {
  required: (label: string) => (v: string) =>
    !v.trim() ? `${label} is required` : undefined,

  minLength: (min: number, label: string) => (v: string) =>
    v.trim().length < min ? `${label} must be at least ${min} characters` : undefined,

  phone: (v: string) => {
    const digits = v.replace(/\D/g, '');
    if (!v.trim()) return 'Phone number is required';
    if (digits.length < 6) return 'Enter a valid phone number';
    return undefined;
  },

  password: (v: string) => {
    if (!v) return 'Password is required';
    if (v.length < 6) return 'Password must be at least 6 characters';
    return undefined;
  },

  price: (v: string) => {
    if (!v.trim()) return 'Price is required';
    const n = parseFloat(v);
    if (isNaN(n) || n < 0) return 'Enter a valid price (e.g. 120.00)';
    return undefined;
  },

  stock: (v: string) => {
    if (!v.trim()) return 'Quantity is required';
    const n = parseInt(v, 10);
    if (isNaN(n) || n < 0) return 'Enter a valid quantity (e.g. 50)';
    return undefined;
  },

  positiveNumber: (label: string) => (v: string) => {
    if (!v.trim()) return `${label} is required`;
    const n = parseFloat(v);
    if (isNaN(n) || n <= 0) return `${label} must be greater than 0`;
    return undefined;
  },

  combine:
    (...fns: Validator[]) =>
    (v: string) => {
      for (const fn of fns) {
        const err = fn(v);
        if (err) return err;
      }
      return undefined;
    },
};

/** Run all fields' validators and mark them touched. Returns true if all pass. */
export function validateAll(fields: FieldState[], validators: Validator[]): boolean {
  let valid = true;
  fields.forEach((field, i) => {
    const err = validators[i]?.(field.value);
    field.setError(err);
    if (err) valid = false;
  });
  return valid;
}
