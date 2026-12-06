import { NextResponse } from 'next/server';
import { setAdminSessionCookie, verifyAdminCredentials } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'بيانات الدخول غير صالحة',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const isValid = await verifyAdminCredentials(email, password);

    if (!isValid) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(email.trim().toLowerCase());

    return NextResponse.json({
      authenticated: true,
      user: {
        email: email.trim().toLowerCase(),
        role: 'admin' as const,
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تسجيل الدخول' },
      { status: 500 }
    );
  }
}
