// import { NextResponse, NextRequest } from 'next/server';

// const guestroutes = ['/login','/register', '/user-selection','/switch-to-seller/:token'];

// const hybridroutes = ['/', '/onboarding'];

// export function middleware(request: NextRequest) {
//   const path = request.nextUrl.pathname;
//   const token = request.cookies.get('accessToken');

//   if (hybridroutes.filter((el) => path.includes(el)).length > 0) {
//     return callnext(request);
//   }

//   if (!guestroutes.includes(path) && !token?.value?.length) {
//     return NextResponse.redirect(new URL('/login', request.url));
//   }
//   if (guestroutes.includes(path) && token?.value?.length) {
//     return NextResponse.redirect(new URL('/app/dashboard', request.url));
//   }
//   const url = new URL(request.url);
//   const origin = url.origin;
//   const pathname = url.pathname;
//   const requestHeaders = new Headers(request.headers);
//   requestHeaders.set('x-url', request.url);
//   requestHeaders.set('x-origin', origin);
//   requestHeaders.set('x-pathname', pathname);

//   return NextResponse.next({
//     request: {
//       headers: requestHeaders,
//     },
//   });
// }

// const callnext = (request: NextRequest) => {
//   const url = new URL(request.url);
//   const origin = url.origin;
//   const pathname = url.pathname;
//   const requestHeaders = new Headers(request.headers);
//   requestHeaders.set('x-url', request.url);
//   requestHeaders.set('x-origin', origin);
//   requestHeaders.set('x-pathname', pathname);

//   return NextResponse.next({
//     request: {
//       headers: requestHeaders,
//     },
//   });
// };
// // See "Matching Paths" below to learn more
// export const config = {
//   matcher: [
//     '/',
//     '/login',
//     '/register',
//     '/user-selection',
//     '/switch-to-seller/:token',
//     '/onboarding',
//     '/app/dashboard',
//     '/app/product',
//     '/app/product/create',
//     '/app/product/:id',
//     '/app/product/edit/:id',
//     '/app/payment',
//     '/app/order',
//     '/app/order/:id',
//     '/app/order/track-order/:id',
//     '/app/rfq',
//     '/app/open-rfq-quote-form/:id',
//     '/app/invited-rfq-submit-quote/:id',
//     '/app/onGoing-rfq-view-quote/:id',
//     '/app/accepted-rfq-view-quote/:id',
//     '/app/review',
//     '/app/message',
//     '/app/profile',
//     '/app/edit-profile',
//     '/app/notifications',
//   ],
// };
import { NextRequest, NextResponse } from 'next/server';

const guestRoutes = [
  '/login',
  '/register',
  '/user-selection',
  '/switch-to-seller',
  '/update-password',
  '/privacy-policy',
  '/terms',
];
const hybridRoutes = ['/'];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('accessToken')?.value;

  const onboardStatus =
    request.cookies.get('onboardedStatus')?.value === 'true';

  // Check seller password for ALL routes except '/' (password check happens on '/' page itself)
  // Routes that bypass platform password check (static pages)
  const bypassPasswordRoutes = ['/privacy-policy', '/terms'];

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

  if (hybridRoutes.includes(path)) {
    return enhanceRequest(request);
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
      return NextResponse.redirect(new URL('/app/dashboard', request.url));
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
    '/sso',
    '/switch-to-seller/:token*',
    '/onboarding',
    '/update-password',
    '/user-selection',
    '/app/:path*',
  ],
};
