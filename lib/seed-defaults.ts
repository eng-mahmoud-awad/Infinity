import type {
  DemoItem,
  PackageItem,
  PortfolioItem,
  ServiceItem,
  SiteData,
  SiteSettings,
} from '../types/cms';

const FALLBACK_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const DEFAULT_SETTINGS_SEED: Omit<SiteSettings, 'id' | 'updatedAt'> = {
  heroHeadline: 'بنحول معرضك لبراند بيبيع',
  heroSubtitle:
    'استوديو متخصص في التصوير السينمائي وتصميم المواقع التفاعلية لمعارض الأثاث الفاخرة — نبرز تفاصيل شغلك ونحول الزوار لعملاء فعليين.',
  marqueeText:
    'تصوير معارض • هويات بصرية • مواقع إلكترونية • فيديو ريلز • INFINITY STUDIO • إدارة سوشيال ميديا',
  heroVideoUrl: '',
  heroPosterUrl:
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
  beforeImageUrl:
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1400&q=70&sat=-65&bri=-15',
  afterImageUrl:
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
  beforeLabel: 'قبل (تصوير موبايل)',
  afterLabel: 'بعد Infinity',
  whatsapp: '201000000000',
  phone: '+20 100 000 0000',
  instagram: 'https://instagram.com/infinity.studio',
  facebook: 'https://facebook.com/infinity.studio',
};

export const DEFAULT_SERVICES_SEED: Array<Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    title: 'تصوير فوتوغرافي وفيديو',
    description: 'إضاءة سينمائية وزوايا تبرز تفاصيل الخشب والقماش + فيديوهات ريلز بيعية.',
    tag: '01 / PHOTO & REELS',
    badge: '',
    imageUrl:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85',
    order: 1,
  },
  {
    title: 'تصميم الهويات البصرية',
    description: 'لوجو عصري فخم، مطبوعات المعرض، وأغلفة سوشيال ميديا تبني ثقة العميل.',
    tag: '02 / BRAND IDENTITY',
    badge: '',
    imageUrl:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85',
    order: 2,
  },
  {
    title: 'إدارة السوشيال ميديا',
    description: 'خطة محتوى شهرية، تصميمات إعلانية، وإدارة كاملة لصفحات المعرض.',
    tag: '03 / SOCIAL GROWTH',
    badge: '',
    imageUrl:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=85',
    order: 3,
  },
  {
    title: 'تصميم مواقع المعارض',
    description: 'كتالوج أونلاين فائق السرعة مقسّم بالغرف ومربوط بالطلب المباشر على واتساب.',
    tag: '04 / SHOWROOM WEB',
    badge: 'مميز',
    imageUrl:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85',
    order: 4,
  },
];

export const DEFAULT_DEMO_ITEMS_SEED: Array<Omit<DemoItem, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    roomKey: 'living',
    roomLabel: 'غرف معيشة',
    title: 'ركنة ميلانو الفاخرة',
    tag: 'الأكثر طلباً • مودرن 2026',
    description: 'خشب زان أحمر روماني، إسفنج سوفت كثافة عالية، قماش قطيفة مستورد ضد البقع.',
    price: '42,500 EGP',
    imageUrl:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85',
    swatches: [
      { name: 'رمادي فحمي', hex: '#3A3F42', tintColor: 'transparent' },
      { name: 'بيج كريمي', hex: '#C8B69E', tintColor: '#D4B895' },
      { name: 'أخضر زمردي', hex: '#0F6E56', tintColor: '#00A87A' },
      { name: 'كحلي ملكي', hex: '#1E3A5F', tintColor: '#1E4E8C' },
    ],
    order: 1,
  },
  {
    roomKey: 'bedroom',
    roomLabel: 'غرف نوم',
    title: 'غرفة نوم أوبال الكاملة',
    tag: 'تصميم حصري • 2026',
    description: 'سرير كينج تنجيد كابتونيه + دولاب جرار بإضاءة LED داخلية وتسريحة فاخرة.',
    price: '68,000 EGP',
    imageUrl:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=85',
    swatches: [
      { name: 'بيج دافئ', hex: '#C8B69E', tintColor: 'transparent' },
      { name: 'رمادي دخاني', hex: '#4B5256', tintColor: '#4B5256' },
      { name: 'أخضر زيتوني', hex: '#2E5A44', tintColor: '#2E5A44' },
      { name: 'أزرق ليلي', hex: '#1E3A5F', tintColor: '#1E4E8C' },
    ],
    order: 2,
  },
  {
    roomKey: 'dining',
    roomLabel: 'سفرة',
    title: 'سفرة فينيسيا 8 كراسي',
    tag: 'نيو كلاسيك',
    description: 'ترابيزة رخام طبيعي مع أرجل ستانلس ذهبي مطفي و8 كراسي مريحة بتنجيد فاخر.',
    price: '54,000 EGP',
    imageUrl:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1000&q=85',
    swatches: [
      { name: 'عاجي كلاسيك', hex: '#DED6C8', tintColor: 'transparent' },
      { name: 'رمادي فحمي', hex: '#3A3F42', tintColor: '#3A3F42' },
      { name: 'أخضر زمردي', hex: '#0F6E56', tintColor: '#00A87A' },
      { name: 'كافيه موكا', hex: '#7C5E48', tintColor: '#8B684E' },
    ],
    order: 3,
  },
];

export const DEFAULT_PORTFOLIO_SEED: Array<Omit<PortfolioItem, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    title: 'كتالوج معرض رويال للأثاث',
    category: 'web',
    categoryLabel: 'موقع معرض إلكتروني',
    description:
      'موقع كتالوج سريع مقسّم بالغرف مع بحث فوري وطلب عبر واتساب، زود استفسارات العملاء بنسبة 180%.',
    mediaType: 'IMAGE',
    mediaUrl:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    featured: true,
    order: 1,
  },
  {
    title: 'جلسة تصوير كولكشن 2026',
    category: 'photo',
    categoryLabel: 'تصوير معارض',
    description: 'تصوير 24 غرفة نوم وركنات بإضاءة سينمائية تبرز تفاصيل الخشب والقماش.',
    mediaType: 'IMAGE',
    mediaUrl:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    featured: true,
    order: 2,
  },
  {
    title: 'هوية معرض إيليت للأثاث',
    category: 'branding',
    categoryLabel: 'هوية بصرية ولوجو',
    description: 'تصميم لوجو مينيمال، مطبوعات المعرض، وأغلفة فيسبوك وإنستجرام.',
    mediaType: 'IMAGE',
    mediaUrl:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    featured: false,
    order: 3,
  },
  {
    title: 'حملة ريلز موسم الصيف',
    category: 'reels',
    categoryLabel: 'فيديو ريلز',
    description:
      'سلسلة 12 فيديو ريلز بحركات كاميرا سريعة ومونتاج إعلاني حققت أكتر من 450 ألف مشاهدة.',
    mediaType: 'IMAGE',
    mediaUrl:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    featured: true,
    order: 4,
  },
  {
    title: 'تغطية افتتاح الفرع الجديد',
    category: 'photo',
    categoryLabel: 'تصوير معارض',
    description: 'تغطية فوتوغرافية وفيديو كاملة لجميع أقسام المعرض في يوم واحد.',
    mediaType: 'IMAGE',
    mediaUrl:
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80',
    featured: false,
    order: 5,
  },
  {
    title: 'منصة معرض مودرن هوم',
    category: 'web',
    categoryLabel: 'موقع معرض إلكتروني',
    description: 'موقع متكامل بلوحة تحكم سهلة لصاحب المعرض لإضافة الغرف والأسعار.',
    mediaType: 'IMAGE',
    mediaUrl:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    featured: true,
    order: 6,
  },
];

export const DEFAULT_PACKAGES_SEED: Array<Omit<PackageItem, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    name: 'باقة التصوير',
    tierLabel: '01 / MEDIA',
    features: [
      'تصوير فوتوغرافي احترافي للغرف',
      'تصوير ومونتاج 6 فيديوهات ريلز',
      'معالجة إضاءة وألوان احترافية',
      'تسليم بجودة عالية للسوشيال والطباعة',
    ],
    isFeatured: false,
    badgeText: '',
    order: 1,
  },
  {
    name: 'الباقة الشاملة + موقع',
    tierLabel: '02 / FULL STUDIO',
    features: [
      'موقع كتالوج إلكتروني كامل للمعرض',
      'تصميم اللوجو والهوية البصرية',
      'تصوير فوتوغرافي + 10 ريلز شهرياً',
      'إدارة كاملة للبيدج وتصميمات شهرية',
      'ربط الطلب المباشر على واتساب',
    ],
    isFeatured: true,
    badgeText: 'الأكثر طلباً',
    order: 2,
  },
  {
    name: 'باقة السوشيال ميديا',
    tierLabel: '03 / SOCIAL',
    features: [
      'خطة محتوى شهرية لسوق الأثاث',
      '15 تصميم سوشيال ميديا احترافي',
      'كتابة محتوى بيعي (Copywriting)',
      'إدارة ونشر وتقارير أداء شهرية',
    ],
    isFeatured: false,
    badgeText: '',
    order: 3,
  },
];

export function getFallbackSiteData(): SiteData {
  return {
    settings: {
      id: 'fallback-settings',
      ...DEFAULT_SETTINGS_SEED,
      updatedAt: FALLBACK_TIMESTAMP,
    },
    services: DEFAULT_SERVICES_SEED.map((item, idx) => ({
      id: `fallback-service-${idx + 1}`,
      ...item,
      createdAt: FALLBACK_TIMESTAMP,
      updatedAt: FALLBACK_TIMESTAMP,
    })),
    demoItems: DEFAULT_DEMO_ITEMS_SEED.map((item, idx) => ({
      id: `fallback-demo-${idx + 1}`,
      ...item,
      createdAt: FALLBACK_TIMESTAMP,
      updatedAt: FALLBACK_TIMESTAMP,
    })),
    portfolio: DEFAULT_PORTFOLIO_SEED.map((item, idx) => ({
      id: `fallback-portfolio-${idx + 1}`,
      ...item,
      createdAt: FALLBACK_TIMESTAMP,
      updatedAt: FALLBACK_TIMESTAMP,
    })),
    packages: DEFAULT_PACKAGES_SEED.map((item, idx) => ({
      id: `fallback-package-${idx + 1}`,
      ...item,
      createdAt: FALLBACK_TIMESTAMP,
      updatedAt: FALLBACK_TIMESTAMP,
    })),
  };
}
