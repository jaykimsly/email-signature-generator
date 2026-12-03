export interface FormData {
  name: string;
  title: string;
  email: string;
  phone: string;
  phone2: string;
  whatsapp: string;
  website: string;
  address: string;
  companyName: string;
  tagline: string;
  /** Hosted image links. Email apps block uploaded (embedded) images, so these are what get sent. */
  logoUrl: string;
  photoUrl: string;
  ctaText: string;
  ctaUrl: string;
  disclaimer: string;
  linkedin: string;
  github: string;
  x: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
}

export interface Colors {
  mainBg: string;
  cardBg: string;
  cardOpacity: number;
  textColor: string;
  accent: string;
  patternOpacity: number;
}

export interface Layout {
  cardWidth: number;
  cardRadius: number;
  showPattern: boolean;
  patternType: string;
  patternSize: number;
  showPhoto: boolean;
}

export type BulkUser = Partial<FormData>;

export type SocialKey = 'linkedin' | 'github' | 'x' | 'instagram' | 'facebook' | 'tiktok' | 'youtube';

export type TabType = 'desktop' | 'tablet' | 'mobile';
export type PanelType = 'guide' | 'content' | 'contact' | 'colors' | 'layout' | 'pattern' | 'social' | 'bulk';
