import Footer from "../footer/footer";
import Header from "../header/header";
import Menu from "../menu/menu";

export interface LayoutProps {
  children?: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  return (
    <>
      <Header />
      <Menu />
      <main>
        {props.children}
      </main>
      <Footer />
    </>
  );
}

export default Layout;