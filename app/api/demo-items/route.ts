import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getFallbackSiteData, revalidateSiteCache, serializeDemoItem } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { demoItemCreateSchema } from '@/lib/validations';

export async function GET() {
  try {
    const items = await prisma.demoItem.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json(items.map(serializeDemoItem));
  } catch (error) {
    console.warn('[GET /api/demo-items] Fallback to seed demo items:', error);
    return NextResponse.json(getFallbackSiteData().demoItems);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const parsed = demoItemCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات عنصر الديمو غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    let order = parsed.data.order;
    if (order === undefined) {
      const last = await prisma.demoItem.findFirst({
        orderBy: { order: 'desc' },
        select: { order: true },
      });
      order = (last?.order ?? 0) + 1;
    }

    const created = await prisma.demoItem.create({
      data: {
        roomKey: parsed.data.roomKey,
        roomLabel: parsed.data.roomLabel,
        title: parsed.data.title,
        tag: parsed.data.tag || '',
        description: parsed.data.description,
        price: parsed.data.price,
        imageUrl: parsed.data.imageUrl,
        swatches: parsed.data.swatches.map((s) => ({
          name: s.name,
          hex: s.hex,
          tintColor: s.tintColor || 'transparent',
        })),
        order,
      },
    });

    revalidateSiteCache();

    return NextResponse.json(serializeDemoItem(created), { status: 201 });
  } catch (error) {
    console.error('[POST /api/demo-items]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إضافة عنصر الديمو' },
      { status: 500 }
    );
  }
}
