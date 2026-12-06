import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
  DEFAULT_SETTINGS_SEED,
  getFallbackSiteData,
  revalidateSiteCache,
  serializeSettings,
} from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { siteSettingsUpdateSchema } from '@/lib/validations';

export async function GET() {
  try {
    const doc = await prisma.siteSettings.findUnique({
      where: { key: 'singleton' },
    });

    if (!doc) {
      return NextResponse.json(getFallbackSiteData().settings);
    }

    return NextResponse.json(serializeSettings(doc));
  } catch (error) {
    console.warn('[GET /api/settings] Fallback to seed settings:', error);
    return NextResponse.json(getFallbackSiteData().settings);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const parsed = siteSettingsUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات الإعدادات غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const updateData = Object.fromEntries(
      Object.entries(parsed.data).filter(([, v]) => v !== undefined)
    );

    const updated = await prisma.siteSettings.upsert({
      where: { key: 'singleton' },
      update: updateData,
      create: {
        key: 'singleton',
        ...DEFAULT_SETTINGS_SEED,
        ...updateData,
      },
    });

    revalidateSiteCache();

    return NextResponse.json(serializeSettings(updated));
  } catch (error) {
    console.error('[PUT /api/settings]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حفظ إعدادات الموقع' },
      { status: 500 }
    );
  }
}
