import { ToastContainer } from "react-toastify";
import PublicFooter from "../public-footer/public-footer";
import PublicHeader from "../public-header/public-header";

export interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout(props: PublicLayoutProps) {
  return (
    <div>
      <PublicHeader />
      {props.children}
      <PublicFooter />
      <ToastContainer />
    </div>
  );
}

export default PublicLayout;