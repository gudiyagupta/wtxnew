/* eslint-disable @next/next/no-sync-scripts */
'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { ClientHeader } from '@wtx/shared/ui';
import { Amplify } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import toast, { Toaster } from 'react-hot-toast';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  HttpLink,
  ApolloLink,
  Operation
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { getMainDefinition } from '@apollo/client/utilities';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs';
import mixpanel from 'mixpanel-browser';

import { clearAllCookies, MixpanelUserReset, trackMixpanelEvent } from '../utils';
import { GRAPHQL_DEV_URL, GRAPHQL_PROD_URL, MIX_PANEL_TOKEN, PUBLIC_GDPR_URL } from '../constants/env';
import { HelpProvider } from '../contexts/HelpContext';
import HelpModal from '../components/help/HelpModal';
import DraggableHelpButton from '../components/help/DraggableHelpButton';
import './seller-global.css';
import {
  initiateSuspensionSocket,
  initSuspensionListener,
} from '../utils/suspensionSocket';

// Function to handle logout
let hasLoggedOut = false;

// Logout function that only runs once
function logout() {
  if (hasLoggedOut) return;
  hasLoggedOut = true;
  localStorage.clear();
  clearAllCookies()

  // track mixpanel event
  trackMixpanelEvent(TRACK_LOGOUT);
  MixpanelUserReset();
  // Remove session/token
  Cookies.remove('accessToken');
  Cookies.remove('onboardedStatus');
  toast.error('Session Timeout! Please Login.');
  localStorage.clear();

  // Redirect to login after a short delay
  // Perform logout actions: clear tokens, reset local state, etc.
  setTimeout(() => {
    window.location.href = '/login';
  }, 1000);
};
// Create an error link to handle authentication errors
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    for (const { message, extensions, locations, path } of graphQLErrors) {
      // Handle unauthenticated session
      if (extensions?.code === 'UNAUTHENTICATED') {
        logout();
        break;
      }
    }
  }
});

const extractFarmVerificationFileUrl = (value: any): string | null => {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'object' && typeof value.url === 'string') {
    return value.url;
  }

  return null;
};

const extractFarmVerificationFileUrls = (value: any): string[] | null => {
  if (!value) {
    return null;
  }

  const values = Array.isArray(value) ? value : [value];
  const urls = values
    .map((item) => extractFarmVerificationFileUrl(item))
    .filter((url): url is string => Boolean(url));

  return urls.length ? urls : null;
};

const farmVerificationPayloadLink = new ApolloLink((operation, forward) => {
  if (operation.operationName === 'ApplyForFarmVerification') {
    const applicationInput = operation.variables?.applicationInput;

    if (applicationInput) {
      operation.variables = {
        ...operation.variables,
        applicationInput: {
          ...applicationInput,
          ownerShipProof: extractFarmVerificationFileUrl(
            applicationInput.ownerShipProof
          ),
          complianceCertificate: extractFarmVerificationFileUrls(
            applicationInput.complianceCertificate
          ),
          otherDocuments: extractFarmVerificationFileUrls(
            applicationInput.otherDocuments
          ),
          farmVideo: extractFarmVerificationFileUrl(applicationInput.farmVideo),
        },
      };
    }
  }

  return forward(operation);
});

const wsLink = new GraphQLWsLink(
  createClient({
    url: 'wss://dev-seller-api.worldtradex.com/graphql',
  })
);



// function getGraphQLEndpoint(pathname?: string, hasToken?: boolean) {
//   const isDev = process.env.NODE_ENV === 'development';

//   if (hasToken) {
//     // logged in → always main endpoint
//     return isDev
//       ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
//       : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD;
//   }

//   if (pathname?.startsWith('/seller-storefront/')) {
//     // not logged in but storefront route
//     return isDev
//       ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_STOREFRONT_DEV
//       : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_STOREFRONT_PROD;
//   }

//   // fallback → main endpoint
//   return isDev
//     ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
//     : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD;
// }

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

// const httpLink = new HttpLink({
//   uri: getGraphQLEndpoint()
// });

const httpLink = new HttpLink({
  uri:
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
      : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD,
});
// Create Upload Link (Supports File Uploads)
const uploadLink = createUploadLink({
  uri:
    process.env.NODE_ENV === 'development' ? GRAPHQL_DEV_URL : GRAPHQL_PROD_URL,
  headers: {
    'keep-alive': 'true', // Optional for keeping connections open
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
});

const storefrontLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_STOREFRONT_DEV
});

// Determine which link to use
const link = ApolloLink.split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    );
  },
  wsLink, // Use WebSocket for subscriptions
  ApolloLink.split(
    (operation) => operation.getContext().clientName === 'payx',
    payxLink,
    ApolloLink.split(
      (operation) => operation.getContext().clientName === 'plaid',
      plaidLink,
      ApolloLink.split(
        (operation) => operation.getContext().clientName === 'gdpr',
        gdpRLink,
        ApolloLink.split(
          (operation) => operation.getContext().clientName === 'sellerStorefront',
          storefrontLink,
          ApolloLink.split(
            (operation) => {
              const definition = getMainDefinition(operation.query);
              return (
                definition.kind === 'OperationDefinition' &&
                definition.operation === 'mutation' &&
                (operation.getContext().clientName === 'upload' ||
                  operation.query.definitions.some(
                    (def: any) =>
                      'name' in def &&
                      (def.name?.value.toLowerCase().includes('upload') ||
                        def.name?.value.toLowerCase().includes('validate'))
                  ))
              );
            },
            uploadLink, // Use uploadLink for file uploads and clientName='upload' context
            httpLink // Default to normal HTTP link
          )
        ))
    ))
);

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, farmVerificationPayloadLink, authLink, link]),
  cache: new InMemoryCache({
    addTypename: false,
  }),
});

import '@aws-amplify/ui-react/styles.css';
import 'react-phone-number-input/style.css';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/index.css';
import '../styles/index1.css';
import '../styles/responsive.css';
import { TRACK_LOGOUT } from '../constants';
import Cookies from 'js-cookie';
import AppTopBanner from '../components/app-promo/AppTopBanner';
import AppEngagementModal from '../components/app-promo/AppEngagementModal';
import Script from 'next/script';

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
    { prefix: '/app/new-rfq', title: 'Manage RFQs' },
    { prefix: '/app/message', title: 'Messages' },
    { prefix: '/app/orders', title: 'My Listed Orders' },
    { prefix: '/app/ongoing-rfq', title: 'Ongoing RFQs' },
    { prefix: '/app/active-order', title: 'Active Orders' },
    { prefix: '/app/completed-order', title: 'Completed Orders' },
    { prefix: '/app/transactions', title: 'Transaction History' },
    { prefix: '/app/training', title: 'Training Resources' },
    { prefix: '/app/review', title: 'My Reviews' },
    { prefix: '/app/disputes', title: 'Disputes' },
    { prefix: '/app/profile', title: 'Profile' },
    { prefix: '/seller-storefront', title: 'Storefront' },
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
  const [width, setWidth] = useState(1000); // Initialize width to 0 or another default value
  const pathname = usePathname();
  const isStorefront = pathname?.startsWith('/seller-storefront');
  // Redirect landing pages render standalone — no promo banners, no help
  // widgets — so the verification verdict is the only thing on screen.
  const isStandaloneRoute = pathname?.startsWith('/kyc-status');

  const pathNameArray = [
    '/',
    '/login',
    '/register',
    '/forgot-password',
    '/update-password',
    '/user-selection',
    '/switch-to-seller/:token',
    '/onboarding',
    '/app/dashboard',
  ];

  // initialize mixpanel
  mixpanel.init(`${MIX_PANEL_TOKEN}`, {
    autocapture: true,
    debug: true,
    // ip: false,
    // 'secure_cookie': true,
    // cookie_expiration: 90
  });

  useEffect(() => {
    document.title = getRouteTitle(pathname, 'Seller');
  }, [pathname]);

  // Initialize suspension socket listener
  useEffect(() => {
    const socket = initiateSuspensionSocket();
    if (socket) {
      const cleanup = initSuspensionListener(socket);
      return cleanup;
    }
  }, []);

  //  useEffect(() => {
  //   if (typeof window !== 'undefined') {
  //     const token = window.localStorage.getItem('accessToken');
  //     if (token && isTokenValid(token)) {
  //     } else {
  //       logout();
  //     }
  //   }
  // }, [pathname]);

  useEffect(() => {
    // Check if window is defined (ensuring this code runs only in the browser)
    if (typeof window !== 'undefined') {
      // Set initial width
      setWidth(window.innerWidth);

      // Define the resize handler
      function handleResize() {
        setWidth(window.innerWidth);
      }

      // Add event listener
      window.addEventListener('resize', handleResize);

      // Clean up the event listener on component unmount
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  return (
    <html lang="en">
      <head>
        {!isStorefront && (
          <>
            <link
              href="https://maxcdn.bootstrapcdn.com/font-awesome/4.1.0/css/font-awesome.min.css"
              rel="stylesheet"
            />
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
            <link
              rel="stylesheet"
              href="https://cdn.worldtradex.com/css/feather-icons.css"
            />
            <meta
              name="description"
              content="World TradeX connects buyers, sellers, processors, and logistics providers in one seamless platform, revolutionizing the B2B marketplace experience."
            />
            <meta name="robots" content="noindex, nofollow" />
            <link
              href="https://maxcdn.bootstrapcdn.com/font-awesome/4.1.0/css/font-awesome.min.css"
              rel="stylesheet"
            />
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
            <link
              rel="stylesheet"
              href="https://cdn.worldtradex.com/css/feather-icons.css"
            />
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link
              href="https://fonts.googleapis.com/css2?family=Lalezar&display=swap"
              rel="stylesheet"
            />
            <link
              href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
              rel="stylesheet"
            />

            <Script
              src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js"
              integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe"
              crossOrigin="anonymous"
              strategy="afterInteractive"
            ></Script>
            <script
              src="https://code.jquery.com/jquery-3.2.1.slim.min.js"
              integrity="sha384-KJ3o2DKtIkvYIK3UENzmM7KCkRr/rE9/Qpg6aAZGJwFDMVNA/GpGFF93hXpG5KkN"
              crossOrigin="anonymous"
            ></script>
            <script
              src="https://cdnjs.cloudflare.com/ajax/libs/popper.js/1.12.3/umd/popper.min.js"
              integrity="sha384-vFJXuSJphROIrBnz7yo7oB41mKfc8JzQZiCq4NCceLEaO4IHwicKwpJf9c9IpFgh"
              crossOrigin="anonymous"
            ></script>
            <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.4/jquery.min.js"></script>
            <Script src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}&libraries=places`} strategy="afterInteractive"
            ></Script>
          </>)}
      </head>
      <body>
        <ApolloProvider client={client}>
          <HelpProvider appType="SELLER" platform="WEB_APP">
            {/* Mobile-only app banner at the very top for all routes */}
            {!pathname.includes('/app') && !pathname.includes('/seller-storefront') && !isStandaloneRoute && (<AppTopBanner brand="seller" />)}
            <ClientHeader />
            {/* {width < 800 && !pathNameArray?.includes(pathname) ? (
              <div className="mobile-warning">
                For the best experience with World Trade X, we recommend using the
                web view.
              </div>
            ) : (
              children
            )} */}
            {children}
            {width < 600 && !pathname.includes('/seller-storefront') && !isStandaloneRoute && <AppEngagementModal cooldownHours={5 / 60} />}
            {/* <Toaster />
            )} */}
            <Toaster containerStyle={{ zIndex: 9999999999 }} />

            {/* Help System Components */}
            {!isStandaloneRoute && (
              <>
                <HelpModal />
                <DraggableHelpButton />
              </>
            )}
          </HelpProvider>
        </ApolloProvider>
      </body>
    </html>
  );
}
