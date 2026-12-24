export type Language = 'ar' | 'fr';

export type PublishStatus = 'published' | 'draft';

export interface MediaItem {
  url: string;
  caption_ar: string;
  caption_fr: string;
}

export interface VideoEmbed {
  url: string;
  title_ar: string;
  title_fr: string;
}

export interface Category {
  id: string;
  slug: string;
  type: 'project' | 'article';
  name_ar: string;
  name_fr: string;
}

export interface Project {
  id: string;
  slug: string;
  title_ar: string;
  title_fr: string;
  summary_ar: string;
  summary_fr: string;
  description_ar: string;
  description_fr: string;
  categorySlug: string;
  eventDate: string;
  location_ar: string;
  location_fr: string;
  partner_ar: string;
  partner_fr: string;
  coverImage: string;
  gallery: MediaItem[];
  videos: VideoEmbed[];
  status: PublishStatus;
  featured: boolean;
  isDemo: boolean;
  relatedArticleIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Article {
  id: string;
  slug: string;
  title_ar: string;
  title_fr: string;
  excerpt_ar: string;
  excerpt_fr: string;
  content_ar: string;
  content_fr: string;
  author: string;
  categorySlug: string;
  coverImage: string;
  gallery: MediaItem[];
  publishedAt: string;
  status: PublishStatus;
  featured: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title_ar: string;
  title_fr: string;
  summary_ar: string;
  summary_fr: string;
  description_ar: string;
  description_fr: string;
  image: string;
  confirmed: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  title_ar: string;
  title_fr: string;
  caption_ar: string;
  caption_fr: string;
  categorySlug: string;
  projectId: string | null;
  createdAt: string;
}

export interface Partner {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  description_ar: string;
  description_fr: string;
  order: number;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  action: string;
  entityType: 'project' | 'article' | 'service' | 'gallery' | 'partner' | 'settings' | 'message';
  entityTitle: string;
  createdAt: string;
}

export interface SiteSettings {
  siteName_ar: string;
  siteName_fr: string;
  logoUrl: string;
  heroHeadline_ar: string;
  heroHeadline_fr: string;
  heroSubtitle_ar: string;
  heroSubtitle_fr: string;
  heroImage: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  email: string;
  phone: string;
  address_ar: string;
  address_fr: string;
  seoTitle_ar: string;
  seoTitle_fr: string;
  seoDescription_ar: string;
  seoDescription_fr: string;
  defaultLang: Language;
  featuredProjectIds: string[];
  featuredArticleIds: string[];
}

export interface DashboardSummary {
  publishedArticles: number;
  draftArticles: number;
  publishedProjects: number;
  draftProjects: number;
  totalPhotos: number;
  totalServices: number;
  totalPartners: number;
  unreadMessages: number;
  recentActivity: ActivityEntry[];
}

export interface AuthStatus {
  needsSetup: boolean;
  envOverride: boolean;
  authenticated: boolean;
  adminEmail: string | null;
}

export interface PublicSitePayload {
  settings: SiteSettings;
  categories: Category[];
  projects: Project[];
  articles: Article[];
  services: ServiceItem[];
  gallery: GalleryPhoto[];
  partners: Partner[];
}
