'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './(store)/store';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  HttpLink,
  ApolloLink,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';
import { Toaster } from 'react-hot-toast';
import Header from '../components/header/header';
import Footer from '../components/footer/footer';
import SearchBar from '../components/searchbar/SearchBar';
import awsExports from 'src/aws-exports';
import { Amplify } from 'aws-amplify';
import mixpanel from 'mixpanel-browser';
import Cookies from 'js-cookie';
import { clearAllCookies } from '../utils/functions';
import { MixpanelUserReset } from '../utils/mixPanel';

Amplify.configure(awsExports);

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [width, setWidth] = useState<number>(1000);
  const [hide, setHide] = useState(false);
  const hasLoggedOut = useRef(false);

  useEffect(() => {
    // Example: read search params for `platform` only on client
    try {
      const url = new URL(window.location.href);
      const platform = url.searchParams.get('platform');
      setHide(platform === 'flutter');
    } catch (err) {
      // ignore
    }
  }, []);

  useEffect(() => {
    // Resize listener
    setWidth(window.innerWidth);
    function handleResize() {
      setWidth(window.innerWidth);
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // initialize mixpanel once
    if (process.env.NEXT_PUBLIC_MIX_PANEL_TOKEN) {
      mixpanel.init(`${process.env.NEXT_PUBLIC_MIX_PANEL_TOKEN}`, {
        autocapture: true,
        debug: false,
      });
    }

    return () => {
      try {
        mixpanel.reset();
      } catch (e) {}
    };
  }, []);

  const logout = () => {
    if (hasLoggedOut.current) return;
    hasLoggedOut.current = true;

    try {
      localStorage.clear();
      sessionStorage.clear();
      clearAllCookies();
      Cookies.remove('onboardedStatus');
      MixpanelUserReset();
    } catch (e) {
      console.warn('Error during logout cleanup', e);
    }

    // redirect
    router.push('/');
  };

  // Apollo links that are safe to create only on client
  const wsLink = typeof window !== 'undefined'
    ? new GraphQLWsLink(
        createClient({ url: 'wss://dev-buyer-api.worldtradex.com/graphql' })
      )
    : null;

  const authLink = setContext((_, { headers }) => {
    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : '';
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : '';
    return {
      headers: {
        ...headers,
        Authorization: accessToken || '',
        IdToken: idToken || '',
      },
    };
  });

  const httpLink = new HttpLink({
    uri:
      process.env.NODE_ENV === 'development'
        ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
        : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD,
  });

  // Optional additional named links (plaid/payx) — keep if you use them
  const plaidLink = new HttpLink({ uri: process.env.NEXT_PUBLIC_PLAID_URL || '' });
  const payxLink = new HttpLink({ uri: 'https://dev-payx-api.worldtradex.com/graphql' });

  const splitLink = ApolloLink.split(
    ({ query }) => {
      const def = getMainDefinition(query);
      return def.kind === 'OperationDefinition' && def.operation === 'subscription';
    },
    // use ws if available else fallback to httpLink
    wsLink ?? httpLink,
    ApolloLink.split(
      (operation) => operation.getContext().clientName === 'plaid',
      plaidLink,
      ApolloLink.split(
        (operation) => operation.getContext().clientName === 'payx',
        payxLink,
        httpLink
      )
    )
  );

  const errorLink = onError(({ graphQLErrors }) => {
    if (graphQLErrors) {
      for (const err of graphQLErrors) {
        const extensions = (err as any).extensions;
        if (extensions?.code === 'UNAUTHENTICATED') {
          // Avoid logout during product-detail pages (replicates your original behavior)
          if (!pathname?.includes('/product')) {
            logout();
            break;
          }
        }
      }
    }
  });

  const client = new ApolloClient({
    link: ApolloLink.from([errorLink, authLink, splitLink]),
    cache: new InMemoryCache({ addTypename: false }),
  });

  return (
    <Provider store={store}>
      <PersistGate
        persistor={persistor}
        loading={
          <div className="d-flex justify-content-center align-items-lg-center" style={{ height: '30rem' }}>
            <div className="spinner-border primary" role="status"></div>
          </div>
        }
      >
        <ApolloProvider client={client}>
          {/* header/footer/searchbar live here (client-side only) */}
          {!hide && <Header />}

          <main className={`${pathname?.includes('/app') ? 'mt-15' : ''}`}>{children}</main>

          <Toaster containerStyle={{ zIndex: 9999999999 }} />

          {!pathname?.includes('/app') && !hide && <Footer />}

          {!pathname?.includes('/ai') && pathname !== '/' && (
            <div className="ai-search-bar">{!hide && <SearchBar />}</div>
          )}
        </ApolloProvider>
      </PersistGate>
    </Provider>
  );
}
