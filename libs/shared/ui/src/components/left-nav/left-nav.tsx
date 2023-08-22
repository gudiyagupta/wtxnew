
/* eslint-disable */
"use client"
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export interface LeftNavProps { }

export function LeftNav(props: LeftNavProps) {
  const pathname = usePathname();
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
      <nav className="navbar-vertical-nav d-none d-xl-block ">
        <div className="navbar-vertical">
          {/* THIS DIV CONTAINS LOGO */}
          <div className="px-4 py-5 nav-logo-res">
            <a href="/dashboard" className="navbar-brand">
              <img src="https://buy.dev.worldtradex.com/images/Logo2.png" alt="" style={{ width: "16rem" }} />
            </a>
          </div>
          {/* THIS DIV CONTAINS LOGO */}
          <div className="navbar-vertical-content flex-grow-1 simplebar-scrollable-y">
            <div className="simplebar-wrapper" style={{ margin: 0 }}><div className="simplebar-height-auto-observer-wrapper"><div className="simplebar-height-auto-observer" /></div><div className="simplebar-mask"><div className="simplebar-offset" style={{ right: 0, bottom: 0 }}><div className="simplebar-content-wrapper" tabIndex={0} role="region" aria-label="scrollable content" style={{ height: '100%', overflow: 'hidden scroll' }}><div className="simplebar-content" style={{ padding: 0 }}>
              <ul className="navbar-nav flex-column" id="sideNavbar">
                <li className="nav-item ">
                  <Link className={`nav-link  ${pathname == "/dashboard" ? 'active' : ''}`} href="/dashboard">
                    <div className="d-flex align-items-center">
                      <span className="nav-link-icon"> <i className="bi bi-house" /></span>
                      <span className="nav-link-text">Dashboard</span>
                    </div>
                  </Link>
                </li>
                <li className="nav-item mt-6 mb-3">
                  <span className="nav-label">Store Managements</span></li>
                {
                  leftNavData.map((data) =>
                  (
                    <>
                      <li className="nav-item ">
                        <Link className={`nav-link  ${pathname == data.pathname ? 'active' : ''}`} href={data.pathname}>
                          <div className="d-flex align-items-center">
                            <span className="nav-link-icon"> <i className={data?.icon} /></span>
                            <span className="nav-link-text">{data.text}</span>
                          </div>
                        </Link>
                      </li></>

                  ))

                }
              </ul>
            </div></div></div></div><div className="simplebar-placeholder" style={{ width: 279, height: 1066 }} /></div>

          </div>
        </div>
      </nav>
    </>
  );
}

export default LeftNav;
