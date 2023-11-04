'use client'

import { ToastContainer } from "react-toastify";
import PublicFooter from "../public-footer/public-footer";
import PublicHeader from "../public-header/public-header";

interface layout/layoutProps {
  children: React.ReactNode;
}

function layout/layout(props: layout/layoutProps) {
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

export default layout/layout;