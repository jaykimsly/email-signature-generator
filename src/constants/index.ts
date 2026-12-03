import { Colors, FormData, Layout, SocialKey } from '../types';

export const PATTERNS = {
  african: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='%23000'%3E%3Cpath d='M0 0l40 20L80 0v8L40 28 0 8zM80 80l-40-20L0 80v-8l40-20 40 20z'/%3E%3Cpath d='M20 40l20-10 20 10-20 10zM0 40l20-10v20L0 40zM80 40l-20 10v-20L80 40z'/%3E%3Cpath d='M40 0v16L24 8zM40 0v16l16-8zM40 80V64l-16 8zM40 80V64l16 8z'/%3E%3C/g%3E%3C/svg%3E")`,
  chevron: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cpath d='M30 0L60 15L30 30L0 15z M30 30L60 45L30 60L0 45z' fill='%23000'/%3E%3C/svg%3E")`,
  zigzag: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M0 20L10 10L20 20L30 10L40 20L40 25L30 15L20 25L10 15L0 25z' fill='%23000'/%3E%3C/svg%3E")`,
  tribal: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='%23000'%3E%3Ccircle cx='40' cy='40' r='8'/%3E%3Cpath d='M40 0v20M40 60v20M0 40h20M60 40h20' stroke='%23000' stroke-width='4'/%3E%3Cpath d='M12 12l16 16M52 12l-16 16M12 68l16-16M52 68l-16-16' stroke='%23000' stroke-width='3'/%3E%3C/g%3E%3C/svg%3E")`,
  geometric: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cg fill='%23000'%3E%3Crect x='25' y='25' width='10' height='10'/%3E%3Cpolygon points='30,5 35,15 25,15'/%3E%3Cpolygon points='30,55 35,45 25,45'/%3E%3Cpolygon points='5,30 15,25 15,35'/%3E%3Cpolygon points='55,30 45,25 45,35'/%3E%3C/g%3E%3C/svg%3E")`,
  dots: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='5' fill='%23000'/%3E%3C/svg%3E")`,
  lines: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M0 0l40 40M-10 30l40 40M30 -10l40 40' stroke='%23000' stroke-width='3'/%3E%3C/svg%3E")`,
  none: 'none'
};

export const PATTERN_NAMES: Record<string, string> = {
  african: 'African Traditional',
  chevron: 'Chevron',
  zigzag: 'Zigzag',
  tribal: 'Tribal',
  geometric: 'Geometric',
  dots: 'Dots',
  lines: 'Diagonal Lines',
  none: 'None'
};

export const SOCIALS: { key: SocialKey; label: string; placeholder: string }[] = [
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
  { key: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/username' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/page' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@username' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
];

/** Starts personalised to Joachim N Mhlongo; every field can be changed or cleared. */
export const DEFAULT_FORM_DATA: FormData = {
  name: 'Joachim N Mhlongo',
  title: 'Full Stack Software Developer',
  email: 'cobrasnj@gmail.com',
  phone: '+27 83 358 9828',
  phone2: '+27 83 782 4119',
  whatsapp: '+27 83 358 9828',
  website: 'www.jaykimsly.co.za',
  address: 'Johannesburg, South Africa',
  companyName: 'Jaykimsly',
  tagline: 'Web apps, systems and IT support',
  logoUrl: 'https://www.jaykimsly.co.za/brand/icon-192.png',
  photoUrl: 'https://www.jaykimsly.co.za/images/joachim.jpg',
  ctaText: 'See my work',
  ctaUrl: 'https://www.jaykimsly.co.za',
  disclaimer: '',
  linkedin: 'https://linkedin.com/in/jaykimsly',
  github: 'https://github.com/jaykimsly',
  x: '',
  instagram: 'https://instagram.com/jaykimsly',
  facebook: '',
  tiktok: '',
  youtube: '',
};

export const DEFAULT_COLORS: Colors = {
  mainBg: '#141416',
  cardBg: '#f5a524',
  cardOpacity: 0.16,
  textColor: '#f4f1ea',
  accent: '#f5a524',
  patternOpacity: 0.06,
};

export const DEFAULT_LAYOUT: Layout = {
  cardWidth: 52,
  cardRadius: 12,
  showPattern: false,
  patternType: 'geometric',
  patternSize: 50,
  showPhoto: true,
};

/** One-click looks. Each sets the colours; layout and content stay as they are. */
export const THEMES: { name: string; colors: Colors }[] = [
  { name: 'Amber on charcoal', colors: DEFAULT_COLORS },
  { name: 'Clean white', colors: { mainBg: '#ffffff', cardBg: '#f1f5f9', cardOpacity: 1, textColor: '#0f172a', accent: '#2563eb', patternOpacity: 0.05 } },
  { name: 'Ocean', colors: { mainBg: '#0b3954', cardBg: '#ffffff', cardOpacity: 0.12, textColor: '#ffffff', accent: '#5bc0eb', patternOpacity: 0.08 } },
  { name: 'Forest', colors: { mainBg: '#1b4332', cardBg: '#ffffff', cardOpacity: 0.1, textColor: '#f1faee', accent: '#95d5b2', patternOpacity: 0.08 } },
  { name: 'Sunset orange', colors: { mainBg: '#f7941d', cardBg: '#d97b00', cardOpacity: 0.45, textColor: '#ffffff', accent: '#ffffff', patternOpacity: 0.12 } },
];

export const STORAGE_KEY = 'signature-generator:v2';
