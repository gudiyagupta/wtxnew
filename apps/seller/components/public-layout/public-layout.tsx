'use client'

import { ToastContainer } from "react-toastify";
import PublicFooter from "../public-footer/public-footer";
import PublicHeader from "../public-header/public-header";

interface LayoutProps {
  children: React.ReactNode;
}

function Layout(props: LayoutProps) {
  return (
    <div>
      <div className="top-nav-bar">
        <PublicHeader />
      </div>
      <section>
        {props.children}
      </section>
      <PublicFooter />
      <ToastContainer />
    </div>
  );
}

export default Layout;