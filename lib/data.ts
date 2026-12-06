import { cacheLife, cacheTag, revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import {
  DEFAULT_DEMO_ITEMS_SEED,
  DEFAULT_PACKAGES_SEED,
  DEFAULT_PORTFOLIO_SEED,
  DEFAULT_SERVICES_SEED,
  DEFAULT_SETTINGS_SEED,
  getFallbackSiteData,
} from '@/lib/seed-defaults';
import type {
  DemoItem,
  LeadItem,
  PackageItem,
  PortfolioCategory,
  PortfolioItem,
  ServiceItem,
  SiteData,
  SiteSettings,
} from '@/types/cms';

export {
  DEFAULT_DEMO_ITEMS_SEED,
  DEFAULT_PACKAGES_SEED,
  DEFAULT_PORTFOLIO_SEED,
  DEFAULT_SERVICES_SEED,
  DEFAULT_SETTINGS_SEED,
  getFallbackSiteData,
};

export const SITE_DATA_CACHE_TAG = 'site-data';

export function serializeSettings(doc: {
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
  updatedAt: Date;
}): SiteSettings {
  return {
    id: doc.id,
    heroHeadline: doc.heroHeadline,
    heroSubtitle: doc.heroSubtitle,
    marqueeText: doc.marqueeText,
    heroVideoUrl: doc.heroVideoUrl ?? '',
    heroPosterUrl: doc.heroPosterUrl,
    beforeImageUrl: doc.beforeImageUrl,
    afterImageUrl: doc.afterImageUrl,
    beforeLabel: doc.beforeLabel || 'قبل (تصوير موبايل)',
    afterLabel: doc.afterLabel || 'بعد Infinity',
    whatsapp: doc.whatsapp,
    phone: doc.phone,
    instagram: doc.instagram,
    facebook: doc.facebook ?? '',
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function serializeService(doc: {
  id: string;
  title: string;
  description: string;
  tag: string;
  badge: string;
  imageUrl: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}): ServiceItem {
  return {
    id: doc.id,
    title: doc.title,
    description: doc.description,
    tag: doc.tag ?? '',
    badge: doc.badge ?? '',
    imageUrl: doc.imageUrl,
    order: doc.order,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function serializeDemoItem(doc: {
  id: string;
  roomKey: string;
  roomLabel: string;
  title: string;
  tag: string;
  description: string;
  price: string;
  imageUrl: string;
  swatches: Array<{ name: string; hex: string; tintColor: string }>;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}): DemoItem {
  return {
    id: doc.id,
    roomKey: doc.roomKey,
    roomLabel: doc.roomLabel,
    title: doc.title,
    tag: doc.tag ?? '',
    description: doc.description,
    price: doc.price,
    imageUrl: doc.imageUrl,
    swatches: (doc.swatches || []).map((s) => ({
      name: s.name,
      hex: s.hex,
      tintColor: s.tintColor || 'transparent',
    })),
    order: doc.order,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function serializePortfolioItem(doc: {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  description: string;
  mediaType: 'IMAGE' | 'VIDEO';
  mediaUrl: string;
  thumbnailUrl: string;
  featured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}): PortfolioItem {
  const validCategories: PortfolioCategory[] = ['web', 'photo', 'reels', 'branding'];
  const category = validCategories.includes(doc.category as PortfolioCategory)
    ? (doc.category as PortfolioCategory)
    : 'photo';

  return {
    id: doc.id,
    title: doc.title,
    category,
    categoryLabel: doc.categoryLabel || '',
    description: doc.description,
    mediaType: doc.mediaType,
    mediaUrl: doc.mediaUrl,
    thumbnailUrl: doc.thumbnailUrl || (doc.mediaType === 'IMAGE' ? doc.mediaUrl : ''),
    featured: doc.featured,
    order: doc.order,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function serializePackageItem(doc: {
  id: string;
  name: string;
  tierLabel: string;
  features: string[];
  isFeatured: boolean;
  badgeText: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}): PackageItem {
  return {
    id: doc.id,
    name: doc.name,
    tierLabel: doc.tierLabel ?? '',
    features: doc.features || [],
    isFeatured: doc.isFeatured,
    badgeText: doc.badgeText ?? '',
    order: doc.order,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function serializeLead(doc: {
  id: string;
  name: string;
  showroom: string;
  phone: string;
  packageName: string;
  message: string;
  status: 'NEW' | 'CONTACTED';
  createdAt: Date;
  updatedAt: Date;
}): LeadItem {
  return {
    id: doc.id,
    name: doc.name,
    showroom: doc.showroom,
    phone: doc.phone,
    packageName: doc.packageName ?? '',
    message: doc.message ?? '',
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function fetchSiteDataUncached(): Promise<SiteData> {
  const fallback = getFallbackSiteData();

  try {
    const [settingsDoc, servicesDocs, demoDocs, portfolioDocs, packageDocs] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { key: 'singleton' } }),
      prisma.serviceItem.findMany({ orderBy: { order: 'asc' } }),
      prisma.demoItem.findMany({ orderBy: { order: 'asc' } }),
      prisma.portfolioItem.findMany({ orderBy: { order: 'asc' } }),
      prisma.packageItem.findMany({ orderBy: { order: 'asc' } }),
    ]);

    return {
      settings: settingsDoc ? serializeSettings(settingsDoc) : fallback.settings,
      services: servicesDocs.length > 0 ? servicesDocs.map(serializeService) : fallback.services,
      demoItems: demoDocs.length > 0 ? demoDocs.map(serializeDemoItem) : fallback.demoItems,
      portfolio:
        portfolioDocs.length > 0 ? portfolioDocs.map(serializePortfolioItem) : fallback.portfolio,
      packages:
        packageDocs.length > 0 ? packageDocs.map(serializePackageItem) : fallback.packages,
    };
  } catch (error) {
    console.warn('[Infinity Studio] MongoDB unreachable, serving default Arabic seed data:', error);
    return fallback;
  }
}

export async function getSiteData(): Promise<SiteData> {
  'use cache';
  cacheTag(SITE_DATA_CACHE_TAG);
  cacheLife('minutes');

  return fetchSiteDataUncached();
}

export function revalidateSiteCache(): void {
  revalidateTag(SITE_DATA_CACHE_TAG, { expire: 0 });
  revalidatePath('/');
  revalidatePath('/api/site-data');
}
