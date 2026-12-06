import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getFallbackSiteData, revalidateSiteCache, serializePackageItem } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { packageCreateSchema } from '@/lib/validations';

export async function GET() {
  try {
    const items = await prisma.packageItem.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json(items.map(serializePackageItem));
  } catch (error) {
    console.warn('[GET /api/packages] Fallback to seed packages:', error);
    return NextResponse.json(getFallbackSiteData().packages);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const parsed = packageCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات الباقة غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    let order = parsed.data.order;
    if (order === undefined) {
      const last = await prisma.packageItem.findFirst({
        orderBy: { order: 'desc' },
        select: { order: true },
      });
      order = (last?.order ?? 0) + 1;
    }

    const isFeatured = parsed.data.isFeatured ?? false;
    const badgeText = isFeatured
      ? parsed.data.badgeText || 'الأكثر طلباً'
      : parsed.data.badgeText || '';

    const created = await prisma.packageItem.create({
      data: {
        name: parsed.data.name,
        tierLabel: parsed.data.tierLabel || `0${order} / PACKAGE`,
        features: parsed.data.features,
        isFeatured,
        badgeText,
        order,
      },
    });

    revalidateSiteCache();

    return NextResponse.json(serializePackageItem(created), { status: 201 });
  } catch (error) {
    console.error('[POST /api/packages]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إضافة الباقة' },
      { status: 500 }
    );
  }
}
