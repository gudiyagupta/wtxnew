/* eslint-disable */
import LeftNav from '../left-nav/left-nav';
import TopNav from '../top-nav/top-nav';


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
