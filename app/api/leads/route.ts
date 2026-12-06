import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { serializeLead } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { leadCreateSchema } from '@/lib/validations';

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(leads.map(serializeLead));
  } catch (error) {
    console.error('[GET /api/leads]', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحميل الرسائل' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = leadCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'يرجى التأكد من صحة البيانات المدخلة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const created = await prisma.lead.create({
      data: {
        name: parsed.data.name,
        showroom: parsed.data.showroom,
        phone: parsed.data.phone,
        packageName: parsed.data.packageName,
        message: parsed.data.message,
        status: 'NEW',
      },
    });

    revalidatePath('/admin');

    return NextResponse.json(serializeLead(created), { status: 201 });
  } catch (error) {
    console.error('[POST /api/leads]', error);
    return NextResponse.json(
      { error: 'تعذر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى أو التواصل عبر واتساب.' },
      { status: 500 }
    );
  }
}
