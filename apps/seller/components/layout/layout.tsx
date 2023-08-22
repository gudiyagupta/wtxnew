/* eslint-disable */
import LeftNav from '../../../../libs/shared/ui/src/components/left-nav/left-nav';
import TopNav from '../../../../libs/shared/ui/src/components/top-nav/top-nav';


export interface LayoutProps {
  children: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  const leftNavData=[
    {
      "pathname": "/products",
      "text": "Product Management",
      "icon": "bi bi-cart"
    },
    {
      "pathname": "/orders",
      "text": "Order Management",
      "icon": "bi bi-bag"
    },
    {
      "pathname": "/sellers",
      "text": "User Management",
      "icon": "bi bi-shop"
    },
    {
      "pathname": "/profile",
      "text": "Profile",
      "icon": "bi bi-person"
    }
  ]
  return (
    <>
      <TopNav />
      <div className="main-wrapper">
      <LeftNav SideNav={leftNavData} />
        <main className="main-content-wrapper">
       <section className="container">{props.children}</section>
        </main>
      </div>
    </>
  );
}

export default Layout;
