/* eslint-disable */
import LeftNav from '../left-nav/left-nav';
import TopNav from '../top-nav/top-nav';


export interface LayoutProps {
  children: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  const leftNavData=[
    {
      "pathname": "/categories",
      "text": "Categories",
      "icon": "bi bi-list-task"
    },
    {
      "pathname": "/products",
      "text": "Products",
      "icon": "bi bi-cart"
    },
    {
      "pathname": "/orders",
      "text": "Orders",
      "icon": "bi bi-bag"
    },
    {
      "pathname": "/sellers",
      "text": "Sellers/Vendors",
      "icon": "bi bi-shop"
    },
    {
      "pathname": "/customers",
      "text": "Customers",
      "icon": "bi bi-people"
    },
    {
      "pathname": "/reviews",
      "text": "Reviews",
      "icon": "bi bi-star"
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
