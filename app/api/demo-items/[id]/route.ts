import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { revalidateSiteCache, serializeDemoItem } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { demoItemUpdateSchema } from '@/lib/validations';

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) {
    return NextResponse.json({ error: 'معرف عنصر الديمو غير صالح' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = demoItemUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات التحديث غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const updateData = Object.fromEntries(
      Object.entries(parsed.data).filter(([, v]) => v !== undefined)
    );

    const updated = await prisma.demoItem.update({
      where: { id },
      data: updateData,
    });

    revalidateSiteCache();

    return NextResponse.json(serializeDemoItem(updated));
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'عنصر الديمو غير موجود' }, { status: 404 });
    }
    console.error('[PUT /api/demo-items/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تعديل عنصر الديمو' },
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
    return NextResponse.json({ error: 'معرف عنصر الديمو غير صالح' }, { status: 400 });
  }

  try {
    await prisma.demoItem.delete({ where: { id } });
    revalidateSiteCache();
    return NextResponse.json({ success: true, id });
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'عنصر الديمو غير موجود' }, { status: 404 });
    }
    console.error('[DELETE /api/demo-items/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف عنصر الديمو' },
      { status: 500 }
    );
  }
}
