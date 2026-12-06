// FixedFixes design tokens — palette taken from the pitch deck (navy / dark blue).
export const colors = {
  navy: '#1B3A5B',
  navyDark: '#122A44',
  navyLight: '#2C5480',
  accent: '#17A398', // teal "Clear Market Gap" highlight from the deck
  accentSoft: '#E4F6F4',
  sky: '#4A90D9',
  bg: '#F4F6F9',
  card: '#FFFFFF',
  text: '#1A2233',
  textMuted: '#6B7686',
  border: '#E6EAF0',
  success: '#2BA84A',
  warning: '#E8A13A',
  danger: '#D9534F',
  star: '#F5B301',
  white: '#FFFFFF',
};

export const spacing = (n) => n * 4;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const shadow = {
  shadowColor: '#0B1B2E',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 3,
};

// Currency formatter for Indonesian Rupiah.
export function formatRupiah(value) {
  return 'Rp' + Math.round(value).toLocaleString('id-ID');
}
