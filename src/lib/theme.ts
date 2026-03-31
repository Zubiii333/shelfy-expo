// ─── Shelfy Design System ─────────────────────────────────────────────────────
// Single source of truth. Import from here everywhere.

export const T = {
  // Brand
  primary:     '#7B61FF',
  primaryMid:  '#9B85FF',
  primaryBg:   '#EDE8FF',
  primaryDark: '#5A3FE0',

  // Semantic
  success:     '#06D6A0',
  successBg:   '#E6FAF5',
  warning:     '#FFD166',
  warningBg:   '#FFF8E6',
  danger:      '#FF6B6B',
  dangerBg:    '#FFF0F0',
  info:        '#4ECDC4',
  infoBg:      '#E8F8F5',

  // Neutrals
  ink:         '#1A1A2E',
  inkMid:      '#3D3D5C',
  inkSoft:     '#4A4A6A',
  slate:       '#8A8AAA',
  silver:      '#E8E4F8',
  surface:     '#F2EFFE',   // page background
  white:       '#FFFFFF',

  // Elevation (shadow presets)
  shadowSm: {
    shadowColor: '#7B61FF', shadowOpacity: 0.08,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  shadowMd: {
    shadowColor: '#7B61FF', shadowOpacity: 0.12,
    shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  shadowLg: {
    shadowColor: '#7B61FF', shadowOpacity: 0.18,
    shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },

  // Spacing (4pt grid)
  sp: (n: number) => n * 4,

  // Radius
  r: { sm: 10, md: 16, lg: 20, xl: 24, full: 999 },
} as const;
