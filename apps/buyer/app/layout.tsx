/* eslint-disable @next/next/no-sync-scripts */
'use client';

// MUST be first: patches Node.insertBefore/removeChild to survive Google
// Translate detaching React-owned text nodes. Installs on import, before any
// component renders. See utils/googleTranslateDomGuard.ts.
import '../utils/googleTranslateDomGuard';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Amplify } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { toast } from 'react-hot-toast';
import { getMainDefinition } from '@apollo/client/utilities';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { useRouter } from 'next/navigation';
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs';
// import {
//   initiateSuspensionSocket,
//   initSuspensionListener,
// } from '../utils/suspensionSocket';

// Static imports
import Footer from '../components/footer/footer';
import Header from '../components/header/header';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  HttpLink,
  ApolloLink,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './(store)/store';
import '../components/chatbot-button/chatbotbutton.css';

// Function to handle logout

const wsLink = new GraphQLWsLink(
  createClient({
    url: 'wss://dev-buyer-api.worldtradex.com/graphql',
  })
);

const authLink = setContext((_, { headers }) => {
  const accessToken = Cookies.get('accessToken');
  const idToken = Cookies.get('idToken');
  return {
    headers: {
      ...headers,
      Authorization: accessToken ? accessToken : '',
      IdToken: idToken ? idToken : '',
    },
  };
});

const httpLink = new HttpLink({
  uri:
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
      : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD,
});

// Upload Link for file uploads
const uploadLink = createUploadLink({
  uri:
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
      : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD,
  headers: {
    'keep-alive': 'true',
  },
});

const plaidLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_PLAID_URL,
});
const payxLink = new HttpLink({
  uri: `${process.env.NEXT_PUBLIC_PAYX_SOCKET_URL}/graphql`,
});
const gdpRLink = new HttpLink({
  uri: PUBLIC_GDPR_URL,
  // uri:'https://c97e97939ab4.ngrok-free.app/graphql'
});

const link = ApolloLink.split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    );
  },
  wsLink,
  ApolloLink.split(
    (operation) => operation.getContext().clientName === 'plaid',
    plaidLink,
    ApolloLink.split(
      (operation) => operation.getContext().clientName === 'payx',
      payxLink,
      ApolloLink.split(
        (operation) => operation.getContext().clientName === 'gdpr',
        gdpRLink,
        ApolloLink.split(
          ({ query }) => {
            const definition = getMainDefinition(query);
            return (
              definition.kind === 'OperationDefinition' &&
              definition.operation === 'mutation' &&
              query.definitions.some(
                (def: any) =>
                  'name' in def &&
                  (def.name?.value.toLowerCase().includes('upload') ||
                    def.name?.value.toLowerCase().includes('generate'))
              )
            );
          },
          uploadLink, // Use uploadLink for file uploads
          httpLink // Default to normal HTTP link
        )
      )
    )
  )
);

import '@aws-amplify/ui-react/styles.css';
import 'react-phone-number-input/style.css';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/index.css';
import '../styles/index-a.css';
import '../styles/index1.css';

import '../assets/custom.css';
import Cookies from 'js-cookie';
import SearchBar from '../components/searchbar/SearchBar';
import mixpanel from 'mixpanel-browser';
import { MixpanelUserReset } from '../utils/mixPanel';
import { clearAllCookies } from '../utils/functions';
import Script from 'next/script';
import AppEngagementModal from '../components/app-promo/AppEngagementModal';
import { BUYER_MODULE_PASSWORD, PUBLIC_GDPR_URL } from '../constants/env';
import { CurrencyProvider } from '../hooks/currencycontext';
import { HelpProvider } from '../contexts/HelpContext';
import HelpModal from '../components/help/HelpModal';
import DraggableHelpButton from '../components/help/DraggableHelpButton';
import { ModulePassword } from '@wtx/shared/ui';
import { SkeletonGrid } from '../components/skeletons/SkeletonCard';

awsExports.oauth.domain = 'auth.worldtradex.com';
awsExports.oauth.redirectSignIn =
  process.env.NX_AUTH_SIGN_IN_REDIRECT || 'http://localhost:4200/sso';
awsExports.oauth.redirectSignOut =
  process.env.NX_AUTH_SIGN_OUT_REDIRECT || 'http://localhost:4200/logout';
Amplify.configure(awsExports);

function getRouteTitle(pathname: string, appLabel: string) {
  if (!pathname || pathname === '/') {
    return `World TradeX | ${appLabel}`;
  }

  const cleanPath = pathname.split('?')[0].split('#')[0];

  const titleMap: Array<{ prefix: string; title: string }> = [
    { prefix: '/login', title: 'Login' },
    { prefix: '/register', title: 'Register' },
    { prefix: '/forgot-password', title: 'Forgot Password' },
    { prefix: '/update-password', title: 'Update Password' },
    { prefix: '/user-selection', title: 'User Selection' },
    { prefix: '/onboarding', title: 'Onboarding' },
    { prefix: '/app/dashboard', title: 'Dashboard' },
    { prefix: '/app/ait-reroute-rfq', title: 'AIT reroute rfq' },
    { prefix: '/app/new-rfq', title: 'Manage RFQs' },
    { prefix: '/app/message', title: 'Messages' },
    {
      prefix: '/app/orders/livestock-intransit',
      title: 'Livestock In-Transit Marketplace',
    },
    { prefix: '/app/orders', title: 'Order Resale' },
    { prefix: '/app/ongoing-rfq', title: 'Ongoing RFQs' },
    { prefix: '/app/active-order', title: 'Active Orders' },
    { prefix: '/app/completed-order', title: 'Completed Orders' },
    { prefix: '/app/transactions', title: 'Transaction History' },
    { prefix: '/app/training', title: 'Training Resources' },
    { prefix: '/app/review', title: 'My Reviews' },
    { prefix: '/app/disputes', title: 'Disputes' },
    { prefix: '/app/profile', title: 'Profile' },
    { prefix: '/search-page', title: 'Products' },
  ];

  const mapped = titleMap.find((entry) => cleanPath.startsWith(entry.prefix));
  if (mapped) {
    return `${mapped.title} | World TradeX`;
  }

  const parts = cleanPath.split('/').filter(Boolean);
  if (!parts.length) {
    return `World TradeX | ${appLabel}`;
  }

  const primary = parts[0] === 'app' ? parts[1] : parts[0];
  if (!primary) {
    return `World TradeX | ${appLabel}`;
  }

  const pretty = primary
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return `${pretty} | World TradeX`;
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter(); // Get router instance
  const [width, setWidth] = useState(1000); // Initialize width to 0 or another default value
  const searchParams = useSearchParams();
  const [initialDelayDone, setInitialDelayDone] = useState(false);
  const platform = searchParams.get('platform');
  const [showSearch, setShowSearch] = useState(false);
  const [hide, setHide] = useState(false);

  const authSegments = new Set([
    'login',
    'register',
    'onboarding',
    'forgot-password',
    'update-password',
    'user-selection',
    'logout',
    'sso',
  ]);
  const currentSegment = pathname?.split('/')?.[1] || '';
  const isAuthRoute = authSegments.has(currentSegment);
  // Public static pages that must open directly without the platform password.
  // /kyc-status is Shufti's redirect target, so it has to render for whichever
  // browser the hosted journey hands the user back in.
  const publicStaticRoutes = ['/privacy-policy', '/terms', '/kyc-status'];
  const isPublicStaticRoute = publicStaticRoutes.some((route) =>
    pathname?.startsWith(route)
  );
  // Redirect landing pages render standalone: no header, footer, search bar or
  // help widgets, so the verification verdict is the only thing on screen.
  const standaloneRoutes = ['/kyc-status'];
  const isStandaloneRoute = standaloneRoutes.some((route) =>
    pathname?.startsWith(route)
  );
  // Every route skips the artificial full-page spinner delay so the whole-page
  // loader never flashes over them; a content skeleton is shown instead.
  const skipInitialLoader = true;
  // Content skeleton shown while redux-persist rehydrates on skip routes, so the
  // user sees loading placeholders instead of a blank white page or a spinner.
  const contentSkeleton = (
    <div style={{ width: '100%', padding: '2rem 1.5rem' }}>
      <SkeletonGrid count={6} />
    </div>
  );

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  useEffect(() => {
    document.title = getRouteTitle(pathname, 'Buyer');
  }, [pathname]);

  let hasLoggedOut = false;

  // Logout function that only runs once
  const logout = () => {
    if (hasLoggedOut) return;
    hasLoggedOut = true;

    // Remove session/token
    localStorage.clear();
    sessionStorage.clear();

    clearAllCookies();
    Cookies.remove('onboardedStatus');
    Cookies.remove('refreshAccessToken');
    Cookies.remove('accessToken');
    MixpanelUserReset();
    clearAllCookies();
    localStorage.clear();
    MixpanelUserReset();
    // Redirect to login after a short delay
    setTimeout(() => {
      router.push('/'); // Redirect without reload
    }, 1000);
  };
  mixpanel.init(`${process.env.NEXT_PUBLIC_MIX_PANEL_TOKEN}`, {
    autocapture: true, // enable autocapture
    debug: true,
  });

  // Create an error link to handle authentication errors
  const errorLink = onError(({ graphQLErrors }) => {
    if (graphQLErrors) {
      for (const { extensions } of graphQLErrors) {
        // Handle unauthenticated session
        if (extensions?.code === 'UNAUTHENTICATED') {
          if (!window.location.pathname.includes('/product')) {
            logout();
            break;
          }
        }
      }
    }
  });

  // Initialize suspension socket listener
  // useEffect(() => {
  //   const socket = initiateSuspensionSocket();
  //   if (socket) {
  //     const cleanup = initSuspensionListener(socket);
  //     return cleanup;
  //   }
  // }, []);

  // Create the Apollo client once for the app's lifetime. Previously it was
  // recreated on every RootLayout re-render (route change / state updates),
  // which replaced the cache and forced all mounted queries to refetch —
  // causing detail pages to load/refresh twice.
  const client = useMemo(
    () =>
      new ApolloClient({
        link: ApolloLink.from([errorLink, authLink, link]),
        cache: new InMemoryCache({
          addTypename: false,
        }),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Set width once on mount only — no resize listener, so no re-renders/API re-calls on resize
      setWidth(window.innerWidth);

      // Dynamic Tailwind CSS injection
      const tailwindId = 'tailwind-css';
      const existing = document.getElementById(tailwindId);

      if (pathname.includes('/payx') && !existing) {
        const link = document.createElement('link');
        link.id = tailwindId;
        link.rel = 'stylesheet';
        link.href =
          'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
        document.head.appendChild(link);
      } else if (!pathname.includes('/payx') && existing) {
        existing.remove();
      }
    }
  }, []);

  useEffect(() => {
    setInitialDelayDone(false);
    const timer = window.setTimeout(() => {
      setInitialDelayDone(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [pathname]);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if password is verified
    const verified = Cookies.get('wtxRedirectToDashboard') === 'true';
    setIsVerified(verified);
  }, []);
  return (
    <html>
      <head>
        <meta
          name="description"
          content="World TradeX connects buyers, sellers, processors, and logistics providers in one seamless platform, revolutionizing the B2B marketplace experience."
        />

        <link
          href="https://maxcdn.bootstrapcdn.com/font-awesome/4.1.0/css/font-awesome.min.css"
          rel="stylesheet"
        />
        {/* CDN WEB LINK */}
        <link
          rel="stylesheet"
          href="https://cdn.worldtradex.com/css/theme.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.worldtradex.com/css/custom.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css"
        />
        {/* LOCAL WEB File */}
        {/* <link href="/assets/css/theme.min.css" rel="stylesheet" />
        <link href="/assets/css/custom.css" rel="stylesheet" />
        <link href="/assets/css/bootstrap-icon.css" rel="stylesheet" /> */}
        {/* tailwind */}
        {/* <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script> */}
        <link
          rel="stylesheet"
          href="https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css"
        />
        {/* Tailwind  */}
        {/* <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script> */}
        <link
          rel="stylesheet"
          href="https://wtx-cdn.s3.amazonaws.com/css/custom.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Lalezar&display=swap"
          rel="stylesheet"
        ></link>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        ></link>

        {/* <script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js"
          integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe"
          crossOrigin="anonymous"
          defer
        ></script> */}
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js"
          integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <script
          src="https://code.jquery.com/jquery-3.2.1.slim.min.js"
          integrity="sha384-KJ3o2DKtIkvYIK3UENzmM7KCkRr/rE9/Qpg6aAZGJwFDMVNA/GpGFF93hXpG5KkN"
          crossOrigin="anonymous"
        ></script>
        <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.4/jquery.min.js"></script>
        <Script
          src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}&libraries=places`}
          strategy="afterInteractive"
        />
        <script
          src="https://cdnjs.cloudflare.com/ajax/libs/popper.js/1.12.3/umd/popper.min.js"
          integrity="sha384-vFJXuSJphROIrBnz7yo7oB41mKfc8JzQZiCq4NCceLEaO4IHwicKwpJf9c9IpFgh"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body>
        <Provider store={store}>
          <PersistGate
            persistor={persistor}
            loading={
              // Routes that render their own skeleton/loading UI show a content
              // skeleton instead of the full-page rehydration spinner, so the
              // whole-page loader never blocks them and no blank page flashes.
              skipInitialLoader ? contentSkeleton : (
                <div
                  className="d-flex justify-content-center align-items-lg-center"
                  style={{ height: '30rem' }}
                >
                  <div className="spinner-border primary" role="status"></div>
                </div>
              )
            }
          >
            <ApolloProvider client={client}>
              <CurrencyProvider>
                <HelpProvider appType="BUYER" platform="WEB_APP">
                  {isVerified === false &&
                  platform !== 'flutter' &&
                  !isPublicStaticRoute ? (
                    <ModulePassword
                      cookieName="wtxRedirectToDashboard"
                      expectedPassword={BUYER_MODULE_PASSWORD || ''}
                      cookieExpirationDays={7}
                      defaultRedirect="/"
                      passwordLabel="Enter Password"
                      description="Please enter the password to access this platform"
                      title="Platform Locked"
                      successMessage="Access granted!"
                      errorMessage="Invalid password. Please try again."
                      onVerifySuccess={() => setIsVerified(true)}
                      skipAutoRedirect={false}
                    />
                  ) : (
                    <>
                      {!initialDelayDone && !skipInitialLoader ? (
                        <div
                          className="d-flex justify-content-center align-items-lg-center"
                          style={{ height: '30rem' }}
                        >
                          <div
                            className="spinner-border primary"
                            role="status"
                          ></div>
                        </div>
                      ) : (
                        <>
                          {!hide && !isAuthRoute && !isStandaloneRoute && (
                            <Header />
                          )}
                          <main
                            className={
                              isAuthRoute || isStandaloneRoute
                                ? ''
                                : pathname.includes('/app')
                                ? 'mt-18 mt-sm-12'
                                : pathname === '/'
                                ? 'mt-10 mt-sm-0'
                                : !hide
                                ? 'mt-10 mt-sm-0'
                                : ''
                            }
                          >
                            {children}
                          </main>
                          {/* App engagement modal - mobile web only */}
                          {width < 600 && !isAuthRoute && !isStandaloneRoute && (
                            <AppEngagementModal cooldownHours={5 / 60} />
                          )}
                          <Toaster containerStyle={{ zIndex: 9999999999 }} />
                          {!pathname.includes('/app') &&
                            !hide &&
                            !isAuthRoute &&
                            !isStandaloneRoute && <Footer />}
                          {!pathname.includes('/ai') &&
                            pathname !== '/' &&
                            !isStandaloneRoute && (
                              <div className="ai-search-bar">
                                {!hide && <SearchBar />}
                              </div>
                            )}

                          {!isStandaloneRoute && (
                            <>
                              <HelpModal />
                              <DraggableHelpButton />
                            </>
                          )}
                        </>
                      )}
                    </>
                  )}
                </HelpProvider>
              </CurrencyProvider>
            </ApolloProvider>
          </PersistGate>
        </Provider>
      </body>
    </html>
  );
}
