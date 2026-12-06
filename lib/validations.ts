import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('البريد الإلكتروني غير صالح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

export const cloudinarySignSchema = z.object({
  resourceType: z.enum(['image', 'video', 'auto']).optional().default('auto'),
  folder: z.string().trim().min(1).max(120).optional().default('infinity-studio'),
});

export const siteSettingsUpdateSchema = z.object({
  heroHeadline: z.string().trim().min(2, 'العنوان الرئيسي مطلوب').optional(),
  heroSubtitle: z.string().trim().optional(),
  marqueeText: z.string().trim().min(2, 'نص الشريط المتحرك مطلوب').optional(),
  heroVideoUrl: z.string().trim().optional().nullable().transform((v) => v ?? ''),
  heroPosterUrl: z.string().trim().min(1, 'صورة الغلاف البديلة مطلوبة').optional(),
  beforeImageUrl: z.string().trim().min(1, 'صورة (قبل) مطلوبة').optional(),
  afterImageUrl: z.string().trim().min(1, 'صورة (بعد) مطلوبة').optional(),
  beforeLabel: z.string().trim().min(1).optional(),
  afterLabel: z.string().trim().min(1).optional(),
  whatsapp: z.string().trim().min(5, 'رقم الواتساب مطلوب').optional(),
  phone: z.string().trim().optional(),
  instagram: z.string().trim().optional(),
  facebook: z.string().trim().optional().nullable().transform((v) => v ?? ''),
});

export const serviceCreateSchema = z.object({
  title: z.string().trim().min(2, 'عنوان الخدمة مطلوب'),
  description: z.string().trim().min(3, 'وصف الخدمة مطلوب'),
  tag: z.string().trim().optional().default(''),
  badge: z.string().trim().optional().default(''),
  imageUrl: z.string().trim().min(1, 'صورة المعاينة مطلوبة'),
  order: z.number().int().optional(),
});

export const serviceUpdateSchema = serviceCreateSchema.partial();

export const demoSwatchSchema = z.object({
  name: z.string().trim().min(1, 'اسم اللون مطلوب'),
  hex: z.string().trim().min(3, 'كود اللون مطلوب'),
  tintColor: z.string().trim().optional().default('transparent'),
});

export const demoItemCreateSchema = z.object({
  roomKey: z.string().trim().min(1, 'مفتاح الغرفة مطلوب'),
  roomLabel: z.string().trim().min(1, 'اسم تبويب الغرفة مطلوب'),
  title: z.string().trim().min(2, 'اسم القطعة مطلوب'),
  tag: z.string().trim().optional().default(''),
  description: z.string().trim().min(3, 'وصف القطعة مطلوب'),
  price: z.string().trim().min(1, 'السعر مطلوب'),
  imageUrl: z.string().trim().min(1, 'صورة القطعة مطلوبة'),
  swatches: z.array(demoSwatchSchema).min(1, 'أضف لون قماش واحد على الأقل'),
  order: z.number().int().optional(),
});

export const demoItemUpdateSchema = demoItemCreateSchema.partial();

export const CATEGORY_LABELS: Record<'web' | 'photo' | 'reels' | 'branding', string> = {
  web: 'موقع معرض إلكتروني',
  photo: 'تصوير معارض',
  reels: 'فيديو ريلز',
  branding: 'هوية بصرية ولوجو',
};

export const portfolioCreateSchema = z.object({
  title: z.string().trim().min(2, 'عنوان المشروع مطلوب'),
  category: z.enum(['web', 'photo', 'reels', 'branding']),
  categoryLabel: z.string().trim().optional(),
  description: z.string().trim().min(3, 'وصف المشروع مطلوب'),
  mediaType: z.enum(['IMAGE', 'VIDEO']).default('IMAGE'),
  mediaUrl: z.string().trim().min(1, 'رابط الصورة أو الفيديو مطلوب'),
  thumbnailUrl: z.string().trim().optional().nullable().transform((v) => v ?? ''),
  featured: z.boolean().optional().default(false),
  order: z.number().int().optional(),
});

export const portfolioUpdateSchema = portfolioCreateSchema.partial();

export const packageCreateSchema = z.object({
  name: z.string().trim().min(2, 'اسم الباقة مطلوب'),
  tierLabel: z.string().trim().optional().default(''),
  features: z
    .array(z.string().trim().min(1))
    .min(1, 'أضف ميزة واحدة على الأقل للباقة'),
  isFeatured: z.boolean().optional().default(false),
  badgeText: z.string().trim().optional().default('الأكثر طلباً'),
  order: z.number().int().optional(),
});

export const packageUpdateSchema = packageCreateSchema.partial();

export const leadCreateSchema = z
  .object({
    name: z.string().trim().min(2, 'الاسم مطلوب (حرفين على الأقل)').max(100),
    showroom: z.string().trim().min(2, 'اسم المعرض مطلوب').max(120),
    phone: z
      .string()
      .trim()
      .min(8, 'رقم الواتساب غير صحيح')
      .max(25)
      .regex(/^[0-9+\s()-]{8,25}$/, 'يرجى إدخال رقم واتساب صحيح'),
    packageName: z.string().trim().max(120).optional(),
    package: z.string().trim().max(120).optional(),
    message: z.string().trim().max(1000).optional().default(''),
  })
  .transform((val) => ({
    name: val.name,
    showroom: val.showroom,
    phone: val.phone,
    packageName: val.packageName || val.package || '',
    message: val.message || '',
  }));

export const leadUpdateSchema = z
  .object({
    status: z.enum(['NEW', 'CONTACTED']).optional(),
    contacted: z.boolean().optional(),
  })
  .refine((val) => val.status !== undefined || val.contacted !== undefined, {
    message: 'يجب تحديد حالة الرسالة',
  })
  .transform((val) => ({
    status: val.status ?? (val.contacted ? 'CONTACTED' : 'NEW'),
  }));
