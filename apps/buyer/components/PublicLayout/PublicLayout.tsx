'use client';
/* eslint-disable*/
import Footer from '../PublicFooter/PublicFooter';
import Header from '../PublicHeader/PublicHeader';
import { ToastContainer} from 'react-toastify';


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
            <ToastContainer/>
            {props.children}
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default PublicLayout;