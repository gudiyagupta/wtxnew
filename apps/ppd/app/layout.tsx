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
import Cookies from 'js-cookie';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './(store)/store';
import { clearUserData } from '../utils';
import mixpanel from 'mixpanel-browser';
import { MixpanelUserReset, trackMixpanelEvent } from '../utils/mixPanel';
import { PPD_AUTH_LOGOUT } from '../constants/mix_panel_constant';

import '@aws-amplify/ui-react/styles.css';
import 'react-phone-number-input/style.css';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/index.css';
import '../styles/index1.css';
import "../styles/responsive.css"
import '../assets/custom.css';
import { clearAllCookies } from '../utils/functions';
import AppEngagementModal from '../components/app-promo/AppEngagementModal';
import AppTopBanner from '../components/app-promo/AppTopBanner';

// Function to handle logout
// const logout = () => {
//   // Perform logout actions: clear tokens, reset local state, etc.
//   Cookies.remove('accessToken')
//   localStorage.clear();
//   MixpanelUserReset()
//   trackMixpanelEvent(PPD_AUTH_LOGOUT)
//   clearUserData()
//   toast.error('Session Timeout! Please Login.');
//   window.location.href = '/login';
// };
let hasLoggedOut = false;

// Logout function that only runs once
export const logout = () => {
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

const plaidLink = new HttpLink({
    uri:process.env.NEXT_PUBLIC_PLAID_URL,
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
    httpLink
  )
);

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, link]),
  cache: new InMemoryCache({
    addTypename: false,
  }),
});


awsExports.oauth.domain = 'auth.worldtradex.com';
awsExports.oauth.redirectSignIn =
  process.env.NX_AUTH_SIGN_IN_REDIRECT || 'http://localhost:4200/sso';
awsExports.oauth.redirectSignOut =
  process.env.NX_AUTH_SIGN_OUT_REDIRECT || 'http://localhost:4200/logout';
Amplify.configure(awsExports);

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [width, setWidth] = useState(1000); // Initialize width to 0 or another default value
  const pathname = usePathname();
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
    autocapture: true,    // enable autocapture
    debug:true
});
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
        
          <meta
          name="description"
          content="WorldTradeX connects buyers, sellers, processors, and logistics providers in one seamless platform, revolutionizing the B2B marketplace experience."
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
        {/* <link rel='stylesheet' href='https://cdn.worldtradex.com/css/feather-icons.css' /> */}
        <link
          rel="stylesheet"
          href="https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css"
        />
        <link
          rel="stylesheet"
          href="https://wtx-cdn.s3.amazonaws.com/css/custom.css"
        />

        <script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js"
          integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe"
          crossOrigin="anonymous"
        ></script>
        <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.4/jquery.min.js"></script>
        <script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4&v=3.exp@sensor=false&libraries=places"></script>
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
      </head>
      <body>
      <Provider store={store}>
          <PersistGate
            persistor={persistor}
            loading={
              <div
                className="d-flex justify-content-center align-items-lg-center"
                style={{ height: '30rem' }}
              >
                <div className="spinner-border primary" role="status"></div>
              </div>
            }
          >
        <ApolloProvider client={client}>
          {/* Mobile-only app banner at the very top for all routes */}
          {!pathname.includes('/app') && <AppTopBanner brand="ppd" />}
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
          {width < 600 && <AppEngagementModal cooldownHours={5/60} />}
          <Toaster />
        </ApolloProvider>
        </PersistGate>
        </Provider>
      </body>
    </html>
  );
}
