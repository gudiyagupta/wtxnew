import Footer from '../footer/footer';
import Header from '../header/header';
import styles from './layout.module.css';

/* eslint-disable-next-line */
export interface LayoutProps {
  children: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  return (
    <div>
    <Header/>
    <div className='main'>
    <main className='buyer-main'>
    <section className='container'>
    {props.children}
    </section>
    </main>
    <Footer/>
    </div>
    </div>
  );
}

export default Layout;
