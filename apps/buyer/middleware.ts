import { NextResponse, NextRequest } from 'next/server';

const guestroutes = ['/login','/register','/','/user-selection'];


export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('accessToken');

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
    '/onboarding',
    '/app/dashboard',
    'app/message',
    '/app/rfq',
    'app/notification',
    '/app/orders',
    '/app/transactions',
    '/app/profile',
    '/app/profile/edit/company-info',
    '/search-page/:id',
    '/app/orders/:id',
    '/app/orders/track-order/:id',
    '/app/rfq/raise-open-rfq',
    '/app/rfq/view-details/raised/invited/:id',
    '/app/rfq/view-details/ongoing/invited/:id',
    '/app/rfq/raise-rfq',
    '/app/rfq/raise-rfq-shipment/:id',
    '/app/rfq/raise-rfq-ppd',
    '/product/:id',
    '/new-arrivals',
    

  ],
};
