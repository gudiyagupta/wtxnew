'use client';

import Footer from '../PublicFooter/PublicFooter';
import Header from '../PublicHeader/PublicHeader';

/* eslint-disable*/
export interface PublicLayoutProps {
  children?: React.ReactNode;
}

function PublicLayout(props: PublicLayoutProps) {
  return (
    <div>
      <Header />
      <div className='main'>
        <main className='buyer-main'>
          <section className='container-fluid'>
            {props.children}
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default PublicLayout;