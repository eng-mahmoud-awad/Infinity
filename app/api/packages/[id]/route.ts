import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { revalidateSiteCache, serializePackageItem } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { packageUpdateSchema } from '@/lib/validations';

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) {
    return NextResponse.json({ error: 'معرف الباقة غير صالح' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = packageUpdateSchema.safeParse(body);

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

    const updated = await prisma.packageItem.update({
      where: { id },
      data: updateData,
    });

    revalidateSiteCache();

    return NextResponse.json(serializePackageItem(updated));
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'الباقة غير موجودة' }, { status: 404 });
    }
    console.error('[PUT /api/packages/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تعديل الباقة' },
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
    return NextResponse.json({ error: 'معرف الباقة غير صالح' }, { status: 400 });
  }

  try {
    await prisma.packageItem.delete({ where: { id } });
    revalidateSiteCache();
    return NextResponse.json({ success: true, id });
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'الباقة غير موجودة' }, { status: 404 });
    }
    console.error('[DELETE /api/packages/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف الباقة' },
      { status: 500 }
    );
  }
}
