import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getFallbackSiteData, revalidateSiteCache, serializeService } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { serviceCreateSchema } from '@/lib/validations';

export async function GET() {
  try {
    const items = await prisma.serviceItem.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json(items.map(serializeService));
  } catch (error) {
    console.warn('[GET /api/services] Fallback to seed services:', error);
    return NextResponse.json(getFallbackSiteData().services);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const parsed = serviceCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات الخدمة غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    let order = parsed.data.order;
    if (order === undefined) {
      const last = await prisma.serviceItem.findFirst({
        orderBy: { order: 'desc' },
        select: { order: true },
      });
      order = (last?.order ?? 0) + 1;
    }

    const created = await prisma.serviceItem.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        tag: parsed.data.tag || `0${order} / SERVICE`,
        badge: parsed.data.badge || '',
        imageUrl: parsed.data.imageUrl,
        order,
      },
    });

    revalidateSiteCache();

    return NextResponse.json(serializeService(created), { status: 201 });
  } catch (error) {
    console.error('[POST /api/services]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إضافة الخدمة' },
      { status: 500 }
    );
  }
}
