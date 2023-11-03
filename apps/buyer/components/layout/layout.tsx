'use client';

import store from 'libs/helper/src/lib/store';
import { Provider } from 'react-redux';
import Footer from '../footer/footer';
import Header from '../header/header';

export interface LayoutProps {
  children?: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  return (
    <Provider store={store}>
      <Header />
      <div className='main'>
        <main className='buyer-main'>
          <section className='container-fluid'>
            {props.children}
          </section>
        </main>
      </div>
      <Footer />
    </Provider>
  );
}

export default Layout;