import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createSignedUploadParams } from '@/lib/cloudinary';
import { cloudinarySignSchema } from '@/lib/validations';

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    let rawBody: unknown = {};
    try {
      rawBody = await request.json();
    } catch {
      rawBody = {};
    }

    const parsed = cloudinarySignSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات التوقيع غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const signed = createSignedUploadParams({
      resourceType: parsed.data.resourceType,
      folder: parsed.data.folder,
    });

    return NextResponse.json(signed);
  } catch (error) {
    console.error('[POST /api/cloudinary/sign]', error);
    return NextResponse.json(
      { error: 'تعذر إنشاء توقيع الرفع لـ Cloudinary' },
      { status: 500 }
    );
  }
}
