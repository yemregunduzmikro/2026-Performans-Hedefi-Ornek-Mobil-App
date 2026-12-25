// Gündüz renkleri portaldaki tasarım sisteminden geliyor; gece renkleri aynı lacivertin koyu yüzeylere uyarlanmışı.
const light = {
  background: '#F3F5F9',
  card: '#FFFFFF',
  field: '#F3F5F9',
  border: '#E5E9EC',
  borderStrong: '#B2BCC9',
  text: '#121D31',
  textSecondary: '#505F79',
  textMuted: '#5F6E85',
  /** Dolu butonlar ve seçili öğeler. Üzerindeki yazı her zaman onPrimary. */
  primary: '#121D31',
  onPrimary: '#FFFFFF',
  accent: '#0F62FE',
  accentSoft: '#E8F0FF',
  danger: '#DA1E28',
  dangerFill: '#DA1E28',
  success: '#15781D',
  toast: '#202E49',
  overlay: 'rgba(8,14,25,0.45)',
  shadow: '0px 6px 20px rgba(18,29,49,0.06)',
  chartOut: '#121D31',
  chartIn: '#0F62FE',
};

export type Colors = typeof light;

const dark: Colors = {
  background: '#0A101C',
  card: '#141D2E',
  field: '#1C273B',
  border: '#243149',
  borderStrong: '#3D4D6B',
  text: '#F1F4F9',
  textSecondary: '#AAB6C9',
  textMuted: '#94A2B4',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  accent: '#7DB0FF',
  accentSoft: '#1B2C4D',
  danger: '#FF8A8F',
  dangerFill: '#C81E28',
  success: '#6BD68A',
  toast: '#2A3957',
  overlay: 'rgba(0,0,0,0.6)',
  shadow: '0px 0px 0px rgba(0,0,0,0)',
  chartOut: '#A9C8FF',
  chartIn: '#3B7BF5',
};

export const palettes = { light, dark };

/** Durum rozetleri ve belge ikonlarının renk çiftleri: fg yazı/ikon, bg zemin. */
export type TintName = 'blue' | 'purple' | 'amber' | 'teal' | 'green' | 'rose' | 'gray';
type Tints = Record<TintName, { fg: string; bg: string }>;

export const tints: Record<'light' | 'dark', Tints> = {
  light: {
    blue: { fg: '#0B57E3', bg: '#E8F0FF' },
    purple: { fg: '#6D3FC8', bg: '#F1EBFD' },
    amber: { fg: '#865309', bg: '#FDF1DC' },
    teal: { fg: '#0B6B6B', bg: '#DFF5F4' },
    green: { fg: '#15701D', bg: '#E4F6E6' },
    rose: { fg: '#C2182B', bg: '#FDE8EA' },
    gray: { fg: '#505F79', bg: '#EDF0F4' },
  },
  dark: {
    blue: { fg: '#8DB9FF', bg: '#1B2C4D' },
    purple: { fg: '#C3A8FF', bg: '#2C2349' },
    amber: { fg: '#F5C26B', bg: '#3A2C14' },
    teal: { fg: '#6FD9D5', bg: '#12363A' },
    green: { fg: '#7BDC92', bg: '#16351F' },
    rose: { fg: '#FF9CA3', bg: '#42202A' },
    gray: { fg: '#B4C0D2', bg: '#243149' },
  },
};

/** Marka alanı (giriş ekranı, kontör kartı) iki temada da lacivert kalır. */
export const brand = {
  gradient: ['#121D31', '#1D3A78', '#0F62FE'] as const,
  text: '#FFFFFF',
  textSoft: '#D6E2FA',
  glass: 'rgba(255,255,255,0.16)',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };
export const font = { small: 12, body: 14, medium: 16, title: 18, large: 26 };
