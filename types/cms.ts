export type PortfolioMediaType = 'IMAGE' | 'VIDEO';

export type PortfolioCategory = 'web' | 'photo' | 'reels' | 'branding';

export type DemoRoomKey = 'living' | 'bedroom' | 'dining' | (string & {});

export type LeadStatus = 'NEW' | 'CONTACTED';

export interface SiteSettings {
  id: string;
  heroHeadline: string;
  heroSubtitle: string;
  marqueeText: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  beforeLabel: string;
  afterLabel: string;
  whatsapp: string;
  phone: string;
  instagram: string;
  facebook: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  tag: string;
  badge: string;
  imageUrl: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface DemoSwatch {
  name: string;
  hex: string;
  tintColor: string;
}

export interface DemoItem {
  id: string;
  roomKey: DemoRoomKey;
  roomLabel: string;
  title: string;
  tag: string;
  description: string;
  price: string;
  imageUrl: string;
  swatches: DemoSwatch[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  categoryLabel: string;
  description: string;
  mediaType: PortfolioMediaType;
  mediaUrl: string;
  thumbnailUrl: string;
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface PackageItem {
  id: string;
  name: string;
  tierLabel: string;
  features: string[];
  isFeatured: boolean;
  badgeText: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeadItem {
  id: string;
  name: string;
  showroom: string;
  phone: string;
  packageName: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SiteData {
  settings: SiteSettings;
  services: ServiceItem[];
  demoItems: DemoItem[];
  portfolio: PortfolioItem[];
  packages: PackageItem[];
}

export interface AdminUser {
  email: string;
  role: 'admin';
}

export interface CloudinarySignRequest {
  resourceType?: 'image' | 'video' | 'auto';
  folder?: string;
}

export interface CloudinarySignResponse {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  resourceType: 'image' | 'video' | 'auto';
}

export type UpdateSettingsInput = Partial<Omit<SiteSettings, 'id' | 'updatedAt'>>;

export interface CreateServiceInput {
  title: string;
  description: string;
  tag?: string;
  badge?: string;
  imageUrl: string;
  order?: number;
}

export type UpdateServiceInput = Partial<CreateServiceInput>;

export interface CreateDemoItemInput {
  roomKey: string;
  roomLabel: string;
  title: string;
  tag?: string;
  description: string;
  price: string;
  imageUrl: string;
  swatches: DemoSwatch[];
  order?: number;
}

export type UpdateDemoItemInput = Partial<CreateDemoItemInput>;

export interface CreatePortfolioInput {
  title: string;
  category: PortfolioCategory;
  categoryLabel?: string;
  description: string;
  mediaType: PortfolioMediaType;
  mediaUrl: string;
  thumbnailUrl?: string;
  featured?: boolean;
  order?: number;
}

export type UpdatePortfolioInput = Partial<CreatePortfolioInput>;

export interface CreatePackageInput {
  name: string;
  tierLabel?: string;
  features: string[];
  isFeatured?: boolean;
  badgeText?: string;
  order?: number;
}

export type UpdatePackageInput = Partial<CreatePackageInput>;

export interface CreateLeadInput {
  name: string;
  showroom: string;
  phone: string;
  packageName?: string;
  message?: string;
}

export interface UpdateLeadInput {
  status: LeadStatus;
}
