'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Amplify } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import toast, { Toaster } from 'react-hot-toast';
import { getMainDefinition } from '@apollo/client/utilities';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  HttpLink,
  ApolloLink,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './(store)/store';


import '@aws-amplify/ui-react/styles.css';
import 'react-phone-number-input/style.css';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/index.css';
import '../styles/index1.css';
import "../styles/responsive.css"
import '../assets/custom.css';
import '../styles/ppd-landing.css';
import { clearAllCookies } from '../utils/functions';
import AppEngagementModal from '../components/app-promo/AppEngagementModal';
import AppTopBanner from '../components/app-promo/AppTopBanner';
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs';
import {
  initiateSuspensionSocket,
  initSuspensionListener,
} from '../utils/suspensionSocket';


let hasLoggedOut = false;

// Logout function that only runs once
function logout() {
  if (hasLoggedOut) return;
  hasLoggedOut = true;

  // Remove session/token
  Cookies.remove('accessToken');
  Cookies.remove('onboardedStatus');
  localStorage.clear();
  clearAllCookies();
  // Mixpanel and cleanup
  MixpanelUserReset?.();
  trackMixpanelEvent?.(PPD_AUTH_LOGOUT);
  clearUserData?.();

  toast.error('Session Timeout! Please Login.');

  // Redirect to login after a short delay
  setTimeout(() => {
    window.location.href = '/login';
  }, 1000);
};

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

const wsLink = new GraphQLWsLink(
  createClient({
    url: 'wss://dev-ppd-api.worldtradex.com/graphql',
  })
);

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

const authLink = setContext((operation, { headers }) => {
  // Skip auth for public APIs - GetPublicPpdService and GetMorePpdServices
  const publicOperations = ['GetPublicPpdService', 'GetMorePpdServices'];
  const isPublic = publicOperations.includes(operation.operationName || '');
  
  if (isPublic) {
    // Return empty headers for public APIs - no Authorization or IdToken
    return { headers: {} };
  }
  
  const accessToken = Cookies.get('accessToken');
  const idToken = Cookies.get('idToken');
  return {
    headers: {
      ...headers,
      Authorization: accessToken ? accessToken : '',
      IdToken: idToken ? idToken : '',
    }
  }
});


const httpLink = new HttpLink({
  uri: process.env.NODE_ENV === 'development'
    ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
    : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD,
});

const plaidLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_PLAID_URL,
});
const gdpRLink = new HttpLink({
  uri: PUBLIC_GDPR_URL,
});
const payxLink = new HttpLink({
  uri: `${process.env.NEXT_PUBLIC_PAYX_SOCKET_URL}/graphql`,
});
const storefrontLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_STOREFRONT_DEV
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
      (operation) => operation.getContext().clientName === 'storefront',
      storefrontLink,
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
      )))
  ))
);

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, link]),
  cache: new InMemoryCache({
    addTypename: false,
  }),
});

import '@aws-amplify/ui-react/styles.css';
import 'react-phone-number-input/style.css';
import 'react-toastify/dist/ReactToastify.css';
// import '../styles/index.css';
// import '../styles/index1.css';
import '../assets/custom.css';
import Cookies from 'js-cookie';
import { clearUserData } from '../utils';
import mixpanel from 'mixpanel-browser';
import { MixpanelUserReset, trackMixpanelEvent } from '../utils/mixPanel';
import { PPD_AUTH_LOGOUT } from '../constants/mix_panel_constant';
import Script from 'next/script';
import { PUBLIC_GDPR_URL } from '../constants';
import { HelpProvider } from '../contexts/HelpContext';
import HelpModal from '../components/help/HelpModal';
import DraggableHelpButton from '../components/help/DraggableHelpButton';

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
    { prefix: '/storefront', title: 'Storefront' },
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

function addLinkTag(id: string, href: string) {
  if (!document.getElementById(id)) {
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}

function removeTag(id: string) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function addScriptTag(id: string, src: string) {
  if (!document.getElementById(id)) {
    const script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    document.body.appendChild(script);
  }
}

function removeScript(id: string) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [width, setWidth] = useState(1000); // Initialize width to 0 or another default value
  const pathname = usePathname();
  const isStorefront = pathname?.startsWith('/storefront')
  // Redirect landing pages render standalone — no promo banners, no help
  // widgets — so the verification verdict is the only thing on screen.
  const isStandaloneRoute = pathname?.startsWith('/kyc-status')

  const pathNameArray = [
    '/',
    '/login',
    '/register',
    '/forgot-password',
    '/update-password',
    '/user-selection',
    '/switch-to-ppd/:token',
    '/onboarding',
    '/app/dashboard',
  ];
  mixpanel.init(`${process.env.NEXT_PUBLIC_MIX_PANEL_TOKEN}`, {
    autocapture: true, // enable autocapture
    debug: true,
  });

  useEffect(() => {
    document.title = getRouteTitle(pathname, 'PPD');
  }, [pathname]);

  // Initialize suspension socket listener
  useEffect(() => {
    const socket = initiateSuspensionSocket();
    if (socket) {
      const cleanup = initSuspensionListener(socket);
      return cleanup;
    }
  }, []);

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

  useEffect(() => {
    if (!isStorefront) {
      addLinkTag("index-css", "/styles/index.css");
      addLinkTag("index1-css", "/styles/index1.css");
    } else {
      removeTag("index-css");
      removeTag("index1-css");
    }
    // Cleanup: always remove on component unmount/route change
    return () => {
      removeTag("index-css");
      removeTag("index1-css");
    };
  }, [isStorefront]);

  useEffect(() => {
    if (!isStorefront) {
      // Inject Bootstrap CSS and scripts
      addLinkTag(
        'bootstrap-css',
        'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css'
      );
      addScriptTag(
        'bootstrap-js',
        'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js'
      );
      // Add other styles and scripts you want globally here
      addLinkTag(
        'fontawesome-css',
        'https://maxcdn.bootstrapcdn.com/font-awesome/4.1.0/css/font-awesome.min.css'
      );
      addLinkTag(
        'bootstrap-icons-css',
        'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css'
      );
      addLinkTag(
        'theme-css',
        'https://cdn.worldtradex.com/css/theme.min.css'
      );
      addLinkTag(
        'custom-css',
        'https://cdn.worldtradex.com/css/custom.css'
      );
      addLinkTag(
        'feather-icons-css',
        'https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css'
      );
    } else {
      // Inject Tailwind CSS only on storefront
      addLinkTag(
        'tailwind-css',
        '/seller-storefront/seller-storefront.tailwind.min.css'
      );
      // Remove Bootstrap CSS and scripts
      removeTag('bootstrap-css');
      removeScript('bootstrap-js');
      removeTag('fontawesome-css');
      removeTag('bootstrap-icons-css');
      removeTag('theme-css');
      removeTag('custom-css');
      removeTag('feather-icons-css');
    }

    // Cleanup on unmount: remove all injected tags to avoid duplicates
    return () => {
      removeTag('tailwind-css');
      removeTag('bootstrap-css');
      removeScript('bootstrap-js');
      removeTag('fontawesome-css');
      removeTag('bootstrap-icons-css');
      removeTag('theme-css');
      removeTag('custom-css');
      removeTag('feather-icons-css');
    };
  }, [isStorefront]);

  return (
    <html lang="en"> 
      <head>
        <>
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
                href="https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css"
              />
            </>
          )}
          <meta
            name="description"
            content="World TradeX connects buyers, sellers, processors, and logistics providers in one seamless platform, revolutionizing the B2B marketplace experience."
          />
          <meta name="robots" content="noindex, nofollow" />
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
          {/* SSR the same stylesheets the effect below injects (same ids, so
              addLinkTag skips duplicates) — prevents the unstyled full-width
              sidebar flash before hydration */}
          {!isStorefront && (
            <>
              <link
                id="bootstrap-css"
                rel="stylesheet"
                href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css"
              />
              <link
                id="fontawesome-css"
                rel="stylesheet"
                href="https://maxcdn.bootstrapcdn.com/font-awesome/4.1.0/css/font-awesome.min.css"
              />
              <link
                id="bootstrap-icons-css"
                rel="stylesheet"
                href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css"
              />
              <link
                id="theme-css"
                rel="stylesheet"
                href="https://cdn.worldtradex.com/css/theme.min.css"
              />
              <link
                id="custom-css"
                rel="stylesheet"
                href="https://cdn.worldtradex.com/css/custom.css"
              />
              <link
                id="feather-icons-css"
                rel="stylesheet"
                href="https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css"
              />
            </>
          )}
          {/* <link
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
          href="https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css"
        />
        <link
          rel="stylesheet"
          href="https://wtx-cdn.s3.amazonaws.com/css/custom.css"
        /> */}
          {/* <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js"
          integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        ></Script> */}
          <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.4/jquery.min.js"></script>
          <Script src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}&libraries=places`} strategy="afterInteractive"></Script>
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
        </>
      </head>
      <body>
        <Provider store={store}>
          {/* Function-as-child renders the app immediately (no full-screen loader)
              while redux-persist rehydrates in the background */}
          <PersistGate persistor={persistor}>
            {() => (
        <ApolloProvider client={client}>
          <HelpProvider appType="PPD" platform="WEB_APP">
            {/* Mobile-only app banner at the very top for all routes */}
            {!pathname.includes('/app') && !pathname.includes('/storefront') && !isStandaloneRoute && (<AppTopBanner brand="ppd" />)}
            <main>
            {/* {width < 800 && !pathNameArray?.includes(pathname)  ? (
              <div className="mobile-warning">
                For the best experience with World Trade X, we recommend using the
                web view.
              </div> */}
            {/* ) : ( */}
              {children}
            {/* )} */}
            </main>
            {/* App engagement modal - mobile web only */}
            {width < 600 && !isStandaloneRoute && <AppEngagementModal cooldownHours={5/60} />}
            <Toaster
              containerStyle={{ zIndex: 2147483647 }}
              toastOptions={{ style: { zIndex: 2147483647 } }}
            />
            
            {/* Help System Components */}
            {!isStandaloneRoute && (
              <>
                <HelpModal />
                <DraggableHelpButton />
              </>
            )}
          </HelpProvider>
        </ApolloProvider>
            )}
          </PersistGate>
        </Provider>
      </body>
    </html>
  );
}
