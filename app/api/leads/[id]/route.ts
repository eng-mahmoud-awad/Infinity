import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { serializeLead } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { leadUpdateSchema } from '@/lib/validations';

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) {
    return NextResponse.json({ error: 'معرف الرسالة غير صالح' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = leadUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات تحديث الرسالة غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: {
        status: parsed.data.status,
      },
    });

    revalidatePath('/admin');

    return NextResponse.json(serializeLead(updated));
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'الرسالة غير موجودة' }, { status: 404 });
    }
    console.error('[PATCH /api/leads/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث حالة الرسالة' },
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
    return NextResponse.json({ error: 'معرف الرسالة غير صالح' }, { status: 400 });
  }

  try {
    await prisma.lead.delete({ where: { id } });
    revalidatePath('/admin');
    return NextResponse.json({ success: true, id });
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'الرسالة غير موجودة' }, { status: 404 });
    }
    console.error('[DELETE /api/leads/[id]]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف الرسالة' },
      { status: 500 }
    );
  }
}
