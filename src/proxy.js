import { NextResponse } from 'next/server';
import { auth } from '@/auth';

const PUBLIC_PATHS = ['/', '/login', '/register'];

const ROLE_ROUTES = {
  '/patient': 'patient',
  '/expert': 'expert',
  '/centre': 'centre',
  '/pharmacie': 'pharmacie',
  '/admin': 'admin',
};

const DASHBOARDS = {
  patient: '/patient/dashboard',
  expert: '/expert/dashboard',
  centre: '/centre/dashboard',
  pharmacie: '/pharmacie/dashboard',
  admin: '/admin/dashboard',
};

export default async function proxy(req) {
  const { pathname } = req.nextUrl;
  const session = await auth();

  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  for (const [route, requiredRole] of Object.entries(ROLE_ROUTES)) {
    if (pathname.startsWith(route)) {
      if (!session) {
        const url = new URL('/login', req.url);
        url.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(url);
      }
      if (session.user.role !== requiredRole) {
        return NextResponse.redirect(
          new URL(DASHBOARDS[session.user.role] || '/login', req.url)
        );
      }
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|PNG)$).*)',
  ],
};
