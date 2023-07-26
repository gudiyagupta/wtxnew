import { AdminLayout } from '@wtx/admin-layout';
import styles from './layout.module.css';
import LeftNav from '../left-nav/left-nav';
import TopNav from '../top-nav/top-nav';

/* eslint-disable-next-line */
export interface LayoutProps {
  children: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  return (
    <>
      <TopNav />
      <div className="main-wrapper">
        <LeftNav />
        <main className="main-content-wrapper">
          <section className="container">{props.children}</section>
        </main>
      </div>
    </>
  );
}

export default Layout;
