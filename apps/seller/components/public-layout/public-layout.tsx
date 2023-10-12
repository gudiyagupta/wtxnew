'use client'

import { ToastContainer } from "react-toastify";
import PublicFooter from "../public-footer/public-footer";
import PublicHeader from "../public-header/public-header";

interface PublicLayoutProps {
  children: React.ReactNode;
}

function PublicLayout(props: PublicLayoutProps) {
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

export default PublicLayout;