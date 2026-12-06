import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';

function isProtectedApiRequest(pathname: string, method: string): boolean {
  if (!pathname.startsWith('/api/')) return false;

  // Auth endpoints are always reachable
  if (pathname.startsWith('/api/auth/')) return false;

  // Public site-data & public lead creation
  if (pathname === '/api/site-data' && method === 'GET') return false;
  if (pathname === '/api/leads' && method === 'POST') return false;

  // Admin-only endpoints regardless of method
  if (pathname === '/api/cloudinary/sign') return true;
  if (pathname === '/api/leads' || pathname.startsWith('/api/leads/')) return true;

  // Public GETs on CMS collections; mutating methods require admin
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return false;
  }

  return true;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  // Handle /admin routes
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const user = await verifySessionToken(token);

    if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
      if (user) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      return NextResponse.next();
    }

    if (!user) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // Handle protected /api/* routes
  if (isProtectedApiRequest(pathname, method)) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const user = await verifySessionToken(token);

    if (!user) {
      return NextResponse.json(
        { error: 'غير مصرح بالدخول. يرجى تسجيل الدخول أولاً.' },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
