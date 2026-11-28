/** Shared design tokens for the CRM screens. */
export const palette = {
  background: '#F4F5FA',
  surface: '#FFFFFF',
  surfaceMuted: '#FAFAFC',
  border: '#E7E9F2',
  borderStrong: '#D5D9E8',
  text: '#131726',
  textMuted: '#5B6478',
  textFaint: '#8B93A7',
  primary: '#4F46E5',
  primaryDark: '#3F37C9',
  primarySoft: '#EEF0FF',
  success: '#0F7B5F',
  successSoft: '#E7F7F1',
  warning: '#B45309',
  warningSoft: '#FFF6E5',
  danger: '#C23434',
  dangerSoft: '#FDEDED',
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const layout = {
  maxContentWidth: 720,
} as const;

/** Two-letter initials for the avatar bubble. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
