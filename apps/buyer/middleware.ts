import { NextRequest, NextResponse } from 'next/server';

const guestRoutes = [
  '/login',
  '/register',
  '/user-selection',
  '/product',
  '/update-password',
  '/privacy-policy',
  '/terms',
];
const hybridRoutes = ['/'];

/**
 * Same-origin redirect targets only. Rejects absolute URLs and protocol-relative
 * '//host' paths, so ?redirect= can never bounce a user off the platform.
 */
const getSafeRedirect = (value?: string | null) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : null;

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('accessToken')?.value;

  const onboardStatus =
    request.cookies.get('onboardedStatus')?.value === 'true';

  // Routes that bypass platform password check (static pages)
  const bypassPasswordRoutes = ['/privacy-policy', '/terms'];

  // Allow hybrid routes unconditionally
  if (hybridRoutes.includes(path)) {
    return enhanceRequest(request);
  }
  // Check seller password for ALL routes except '/' and static pages
  if (path !== '/' && !bypassPasswordRoutes.some(route => path.startsWith(route))) {
    const wtxRedirectToDashboard =
      request.cookies.get('wtxRedirectToDashboard')?.value === 'true';

    if (!wtxRedirectToDashboard) {
      // Redirect to '/' where password form will be shown
      const redirectUrl = new URL('/', request.url);
      if (path !== '/') {
        redirectUrl.searchParams.set('redirect', path);
      }
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Handle /onboarding route - only allow if user has token but is not onboarded
  if (path === '/onboarding') {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return enhanceRequest(request);
  }

  // Guest routes allowed only if NOT logged in
  if (guestRoutes.some((route) => path.startsWith(route))) {
    if (token && onboardStatus) {
      // Honour an explicit ?redirect= target instead of always dropping the user
      // on the dashboard, so deep links like Contact PPD -> /app/message survive
      // when the user is already signed in.
      const requestedRedirect = getSafeRedirect(
        request.nextUrl.searchParams.get('redirect')
      );
      return NextResponse.redirect(
        new URL(requestedRedirect ?? '/app/dashboard', request.url)
      );
    }
    return enhanceRequest(request);
  }

  // Block all app routes if no token
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If token exists but user is not onboarded
  if (token && !onboardStatus) {
    return NextResponse.redirect(new URL('/onboarding', request.url)); // force login even if user tries to go back
  }
  // Default allow
  return enhanceRequest(request);
}

function enhanceRequest(request: NextRequest) {
  const url = new URL(request.url);
  const headers = new Headers(request.headers);
  headers.set('x-url', request.url);
  headers.set('x-origin', url.origin);
  headers.set('x-pathname', url.pathname);

  return NextResponse.next({
    request: { headers },
  });
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/register',
    '/product/:id ',
    '/sso',
    '/onboarding',
    '/update-password',
    '/user-selection',
    '/app/:path*',
  ],
};
