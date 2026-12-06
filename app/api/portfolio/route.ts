import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getFallbackSiteData, revalidateSiteCache, serializePortfolioItem } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { CATEGORY_LABELS, portfolioCreateSchema } from '@/lib/validations';

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category')?.trim();

  try {
    const items = await prisma.portfolioItem.findMany({
      where:
        category && category !== 'all'
          ? { category }
          : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json(items.map(serializePortfolioItem));
  } catch (error) {
    console.warn('[GET /api/portfolio] Fallback to seed portfolio:', error);
    const fallback = getFallbackSiteData().portfolio;
    return NextResponse.json(
      category && category !== 'all'
        ? fallback.filter((item) => item.category === category)
        : fallback
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const parsed = portfolioCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات المشروع غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    let order = parsed.data.order;
    if (order === undefined) {
      const last = await prisma.portfolioItem.findFirst({
        orderBy: { order: 'desc' },
        select: { order: true },
      });
      order = (last?.order ?? 0) + 1;
    }

    const categoryLabel =
      parsed.data.categoryLabel || CATEGORY_LABELS[parsed.data.category] || '';
    const thumbnailUrl =
      parsed.data.thumbnailUrl ||
      (parsed.data.mediaType === 'IMAGE' ? parsed.data.mediaUrl : '');

    const created = await prisma.portfolioItem.create({
      data: {
        title: parsed.data.title,
        category: parsed.data.category,
        categoryLabel,
        description: parsed.data.description,
        mediaType: parsed.data.mediaType,
        mediaUrl: parsed.data.mediaUrl,
        thumbnailUrl,
        featured: parsed.data.featured ?? false,
        order,
      },
    });

    revalidateSiteCache();

    return NextResponse.json(serializePortfolioItem(created), { status: 201 });
  } catch (error) {
    console.error('[POST /api/portfolio]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إضافة المشروع' },
      { status: 500 }
    );
  }
}
