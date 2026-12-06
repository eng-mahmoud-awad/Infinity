import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { revalidateSiteCache, serializePortfolioItem } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { CATEGORY_LABELS, portfolioUpdateSchema } from '@/lib/validations';

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) {
    return NextResponse.json({ error: 'معرف المشروع غير صالح' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = portfolioUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات التحديث غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const raw = { ...parsed.data };
    if (raw.category && !raw.categoryLabel) {
      raw.categoryLabel = CATEGORY_LABELS[raw.category];
    }

    const updateData = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v !== undefined)
    );

    const updated = await prisma.portfolioItem.update({
      where: { id },
      data: updateData,
    });

    revalidateSiteCache();

    return NextResponse.json(serializePortfolioItem(updated));
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'المشروع غير موجود' }, { status: 404 });
    }
    console.error('[PUT /api/portfolio/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تعديل المشروع' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) {
    return NextResponse.json({ error: 'معرف المشروع غير صالح' }, { status: 400 });
  }

  try {
    await prisma.portfolioItem.delete({ where: { id } });
    revalidateSiteCache();
    return NextResponse.json({ success: true, id });
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'المشروع غير موجود' }, { status: 404 });
    }
    console.error('[DELETE /api/portfolio/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف المشروع' },
      { status: 500 }
    );
  }
}
