import { NextResponse, NextRequest } from 'next/server';

const guestroutes = ['/login','/register', '/user-selection','/switch-to-seller/:token'];

const hybridroutes = ['/', '/onboarding'];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('accessToken');

  if (hybridroutes.filter((el) => path.includes(el)).length > 0) {
    return callnext(request);
  }

  if (!guestroutes.includes(path) && !token?.value?.length) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (guestroutes.includes(path) && token?.value?.length) {
    return NextResponse.redirect(new URL('/app/dashboard', request.url));
  }
  const url = new URL(request.url);
  const origin = url.origin;
  const pathname = url.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-url', request.url);
  requestHeaders.set('x-origin', origin);
  requestHeaders.set('x-pathname', pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

const callnext = (request: NextRequest) => {
  const url = new URL(request.url);
  const origin = url.origin;
  const pathname = url.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-url', request.url);
  requestHeaders.set('x-origin', origin);
  requestHeaders.set('x-pathname', pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
};
// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/',
    '/login',
    '/register',
    '/user-selection',
    '/switch-to-seller/:token',
    '/onboarding',
    '/app/dashboard',
    '/app/product',
    '/app/product/create',
    '/app/product/:id',
    '/app/product/edit/:id',
    '/app/payment',
    '/app/order',
    '/app/order/:id',
    '/app/order/track-order/:id',
    '/app/rfq',
    '/app/open-rfq-quote-form/:id',
    '/app/invited-rfq-submit-quote/:id',
    '/app/onGoing-rfq-view-quote/:id',
    '/app/accepted-rfq-view-quote/:id',
    '/app/review',
    '/app/message',
    '/app/profile',
    '/app/edit-profile',
    '/app/notifications',
  ],
};
