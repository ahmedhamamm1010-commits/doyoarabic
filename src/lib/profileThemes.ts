export interface CoverThemeMeta {
  id: string;
  labelAr: string;
  gradientClass: string;
  canvasFrom: string;
  canvasTo: string;
  accentHex: string;
}

export interface AvatarFrameMeta {
  id: string;
  labelAr: string;
  ringClass: string;
}

export interface QrThemeMeta {
  id: string;
  labelAr: string;
  fgColor: string;
  bgColor: string;
  swatchClass: string;
}

export const COVER_THEMES: CoverThemeMeta[] = [
  {
    id: 'emerald',
    labelAr: 'زمردي دو-عربي',
    gradientClass: 'bg-gradient-to-l from-[#58CC02] via-[#34B54B] to-[#1CB0F6]',
    canvasFrom: '#58CC02',
    canvasTo: '#1CB0F6',
    accentHex: '#58CC02',
  },
  {
    id: 'ocean',
    labelAr: 'محيطي عميق',
    gradientClass: 'bg-gradient-to-l from-[#0077B6] via-[#1CB0F6] to-[#48CAE4]',
    canvasFrom: '#0077B6',
    canvasTo: '#48CAE4',
    accentHex: '#1CB0F6',
  },
  {
    id: 'royal',
    labelAr: 'ملكي بنفسجي',
    gradientClass: 'bg-gradient-to-l from-[#7B2CBF] via-[#CE82FF] to-[#FF6B9D]',
    canvasFrom: '#7B2CBF',
    canvasTo: '#FF6B9D',
    accentHex: '#CE82FF',
  },
  {
    id: 'sunset',
    labelAr: 'غروب ناري',
    gradientClass: 'bg-gradient-to-l from-[#FF4B4B] via-[#FF9600] to-[#FFC800]',
    canvasFrom: '#FF4B4B',
    canvasTo: '#FFC800',
    accentHex: '#FF9600',
  },
  {
    id: 'gold',
    labelAr: 'ذهبي فاخر',
    gradientClass: 'bg-gradient-to-l from-[#B8860B] via-[#FFC800] to-[#FF9600]',
    canvasFrom: '#B8860B',
    canvasTo: '#FFC800',
    accentHex: '#D9A700',
  },
  {
    id: 'midnight',
    labelAr: 'ليلي سينمائي',
    gradientClass: 'bg-gradient-to-l from-[#0F172A] via-[#1E3A5F] to-[#1CB0F6]',
    canvasFrom: '#0F172A',
    canvasTo: '#1CB0F6',
    accentHex: '#1E3A5F',
  },
];

export const AVATAR_FRAMES: AvatarFrameMeta[] = [
  { id: 'none', labelAr: 'بدون إطار', ringClass: 'ring-0' },
  {
    id: 'emerald',
    labelAr: 'زمردي',
    ringClass: 'ring-4 ring-[#58CC02] shadow-[0_0_18px_rgba(88,204,2,0.45)]',
  },
  {
    id: 'gold',
    labelAr: 'ذهبي ملكي',
    ringClass: 'ring-4 ring-[#FFC800] shadow-[0_0_20px_rgba(255,200,0,0.55)]',
  },
  {
    id: 'sky',
    labelAr: 'سماوي',
    ringClass: 'ring-4 ring-[#1CB0F6] shadow-[0_0_18px_rgba(28,176,246,0.45)]',
  },
  {
    id: 'royal',
    labelAr: 'بنفسجي',
    ringClass: 'ring-4 ring-[#CE82FF] shadow-[0_0_18px_rgba(206,130,255,0.5)]',
  },
  {
    id: 'fire',
    labelAr: 'لهب الحماس',
    ringClass: 'ring-4 ring-[#FF9600] shadow-[0_0_20px_rgba(255,150,0,0.55)]',
  },
  {
    id: 'neon',
    labelAr: 'ياقوتي متوهّج',
    ringClass: 'ring-4 ring-[#FF4B4B] shadow-[0_0_20px_rgba(255,75,75,0.55)]',
  },
];

export const QR_THEMES: QrThemeMeta[] = [
  { id: 'emerald', labelAr: 'زمردي', fgColor: '#1E6B00', bgColor: '#FFFFFF', swatchClass: 'bg-[#1E6B00]' },
  { id: 'ocean', labelAr: 'محيطي', fgColor: '#0A558C', bgColor: '#FFFFFF', swatchClass: 'bg-[#0A558C]' },
  { id: 'royal', labelAr: 'ملكي', fgColor: '#6D28D9', bgColor: '#FFFFFF', swatchClass: 'bg-[#6D28D9]' },
  { id: 'gold', labelAr: 'ذهبي داكن', fgColor: '#8A5A00', bgColor: '#FFFDF5', swatchClass: 'bg-[#B8860B]' },
  { id: 'dark', labelAr: 'كلاسيكي', fgColor: '#131F24', bgColor: '#FFFFFF', swatchClass: 'bg-[#131F24]' },
];

export const LEARNING_FOCUS_LABELS: Record<string, string> = {
  general: 'إنجليزية عامة وطلاقة',
  travel: 'السفر والمطار والسياحة',
  business: 'الأعمال والمقابلات',
  ielts: 'تجهيز اختبار IELTS',
  medical: 'الإنجليزية الطبية',
  engineering: 'الهندسة والتقنية',
  phrasal: 'الأفعال المركّبة',
  idioms: 'التعابير والأمثال اليومية',
};

export const COUNTRY_OPTIONS = [
  '',
  'مصر',
  'السعودية',
  'الإمارات',
  'الأردن',
  'فلسطين',
  'الكويت',
  'قطر',
  'البحرين',
  'عُمان',
  'العراق',
  'سوريا',
  'لبنان',
  'المغرب',
  'الجزائر',
  'تونس',
  'ليبيا',
  'السودان',
  'اليمن',
  'دولة أخرى',
];

export function getCoverTheme(id?: string): CoverThemeMeta {
  return COVER_THEMES.find((t) => t.id === id) || COVER_THEMES[0];
}

export function getAvatarFrame(id?: string): AvatarFrameMeta {
  return AVATAR_FRAMES.find((f) => f.id === id) || AVATAR_FRAMES[0];
}

export function getQrTheme(id?: string): QrThemeMeta {
  return QR_THEMES.find((q) => q.id === id) || QR_THEMES[0];
}

export function buildPublicProfileUrl(handle: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/u/${encodeURIComponent(handle)}`;
}
