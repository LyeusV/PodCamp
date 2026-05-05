// Design tokens as TypeScript constants
// These reference CSS variables for runtime theme support

export const colors = {
  primary: 'var(--color-primary)',
  primaryHover: 'var(--color-primary-hover)',
  primaryLight: 'var(--color-primary-light)',
  secondary: 'var(--color-secondary)',
  secondaryHover: 'var(--color-secondary-hover)',
  accent: 'var(--color-accent)',
  accentHover: 'var(--color-accent-hover)',
  background: 'var(--color-background)',
  surface: 'var(--color-surface)',
  surfaceHover: 'var(--color-surface-hover)',
  surfaceElevated: 'var(--color-surface-elevated)',
  textPrimary: 'var(--color-text-primary)',
  textSecondary: 'var(--color-text-secondary)',
  textMuted: 'var(--color-text-muted)',
  textInverse: 'var(--color-text-inverse)',
  border: 'var(--color-border)',
  borderHover: 'var(--color-border-hover)',
  error: 'var(--color-error)',
  errorLight: 'var(--color-error-light)',
  success: 'var(--color-success)',
  successLight: 'var(--color-success-light)',
  warning: 'var(--color-warning)',
  warningLight: 'var(--color-warning-light)',
  info: 'var(--color-info)',
  infoLight: 'var(--color-info-light)',
} as const;

export type ColorKey = keyof typeof colors;
