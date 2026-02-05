import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_ROUTES = [
  '/dashboard',
  '/blogs/new',
  '/blogs/edit',
  '/blogs/my',
  '/favorites',
  '/notifications',
  '/profile',
];

const ADMIN_ROUTES = ['/admin'];

const AUTH_ROUTES = ['/login', '/register'];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );
}

function isAdminRoute(pathname: string): boolean {
  return ADMIN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.includes(pathname);
}

function generateNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Buffer.from(array).toString('base64');
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get('accessToken')?.value;

  // Generate nonce for CSP
  const nonce = generateNonce();

  // Derive API origin from env var
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  let apiOrigin = 'http://localhost:5000';
  try {
    apiOrigin = new URL(apiUrl).origin;
  } catch {
    console.warn('Invalid NEXT_PUBLIC_API_URL, falling back to localhost');
  }

  // Build CSP with nonce
  const cspDirectives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://res.cloudinary.com",
    "font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
    `connect-src 'self' ${apiOrigin} https://fonts.googleapis.com`,
    "frame-ancestors 'none'",
  ].join('; ');

  // Protected & admin routes: require token presence
  if (isProtectedRoute(pathname) || isAdminRoute(pathname)) {
    if (!accessToken) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      const response = NextResponse.redirect(loginUrl);
      response.headers.set('Content-Security-Policy', cspDirectives);
      response.headers.set('x-nonce', nonce);
      return response;
    }
  }

  // Auth routes: skip if already authenticated
  if (isAuthRoute(pathname) && accessToken) {
    const response = NextResponse.redirect(new URL('/', request.url));
    response.headers.set('Content-Security-Policy', cspDirectives);
    response.headers.set('x-nonce', nonce);
    return response;
  }

  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', cspDirectives);
  response.headers.set('x-nonce', nonce);

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
