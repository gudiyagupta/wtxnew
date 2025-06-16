import { NextRequest, NextResponse } from 'next/server';

const guestRoutes = ['/login', '/register', '/user-selection','/product'];
const hybridRoutes = ['/onboarding', '/'];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('accessToken')?.value;
  
  const onboardStatus = request.cookies.get('onboardedStatus')?.value === 'true';

  console.log(`Middleware | path: ${path} | token: ${token ? '✅' : '❌'} | onboard: ${onboardStatus ? '✅' : '❌'}`);

  // Allow hybrid routes unconditionally
  if (hybridRoutes.includes(path)) {
    return enhanceRequest(request);
  }

  // Guest routes allowed only if NOT logged in
  if (guestRoutes.some((route) => path.startsWith(route))) {
    if (token && onboardStatus) {
      return NextResponse.redirect(new URL('/app/dashboard', request.url));
    }
    return enhanceRequest(request);
  }

  // Block all app routes if no token
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If token exists but user is not onboarded
  if (!onboardStatus) {
    return NextResponse.redirect(new URL('/login', request.url)); // force login even if user tries to go back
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
