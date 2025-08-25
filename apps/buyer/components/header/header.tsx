import Link from 'next/link';
import SellerController from './SellerController';
import { useState, useEffect } from 'react';
import AuthControl from '../auth-control/auth-control';
import { usePathname } from 'next/navigation';
import Sidebar from '../sidebar/Sidebar';
import SearchProduct from '../search-producet/search-product-variant';
import HeaderMenu from '../header-menu/HeaderMenu';
import wtxlogo from '../../assets/wtx-logo.png';
import GlobalLaunchBanner from './launchheader';
import FcmTokenComp from '../firebaseForeground/firebaseForeground';

function Header() {
  const [loggedIn, setLoggedIn] = useState<string | null>(null);
  const [fcmCalled, setFCMCalled] = useState(false);
  
  const pathname = usePathname();

  // Function to check if user is logged in
  const checkLoginStatus = () => {
    if (typeof window !== 'undefined') {
      const token = window.localStorage.getItem('accessToken');

      setLoggedIn(token);
    }
  };

  useEffect(() => {
    // Check login status when component mounts or pathname changes
    checkLoginStatus();

    // Listener for storage changes
    const handleStorageChange = () => {
      const token = window.localStorage.getItem('accessToken');
      setLoggedIn(token);
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [pathname]);

  const ShowHeaderMenu = (path: string) => {
    const allowedPaths = [
      '/',
      '/verified-supplier',
      '/why-us',
      '/trade-assurance/shipping',
      '/trade-assurance/learn-more',
      '/safe-and-easy-payments',
      '/get-started',
      '/contact-us',
      '/get-to-know-us',
    ];
    return allowedPaths.includes(path);
  };

  return (
    <div>
      {/* Sidebar */}
      {pathname.includes('/app') && <Sidebar />}

      <div className="border-bottom common_navbar">
        {pathname === '/' && <GlobalLaunchBanner />}
        <header
          className={`${
            ShowHeaderMenu(pathname) ? 'pt-lg-4' : 'py-lg-4'
          } pt-4 border-bottom border-bottom-lg-0`}
        >
          <div className="container-fluid">
            <div
              className={`d-flex align-items-center gx-3 ${
                !pathname.includes('/app') ? ' justify-content-end' : ''
              }`}
            >
              <div>
                <div
                  className={`align-items-center ${
                    pathname.includes('/app') ? 'wtx_logo' : ''
                  }`}
                >
                  <Link className="navbar-brand d-none d-md-block" href="/">
                    <img
                      src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                      alt="WTX Logo"
                      className="responsive-logo"
                      onClick={() => setFCMCalled(true)}
                    />
                  </Link>
                  <Link className="d-block d-md-none" href="/">
                    <img
                      src={wtxlogo.src}
                      alt="WTX Logo"
                      className="header-logo-small"
                    />
                  </Link>
                  <div className=" w-100 ms-4  d-none d-lg-block ">
                    {/* <AsyncSelect placeholder="Search products" loadOptions={searchProducts} onChange={(value: any) => window.location.href = `/product/${value.value}`} /> */}
                  </div>
                </div>
              </div>
              <div className=" w-100">
                {loggedIn ? <SellerController /> : <AuthControl />}
                {/* <div className="btn-hover-box me-4">
                  <div className="btn-hover-box-dropdown p-5">
                    <span className='text-center'><h5>Welcome to World TradeX</h5></span>
                    <div style={{ display: "grid", placeContent: "center" }}>
                    </div>
                  </div>
                </div> */}
              </div>
            </div>
          </div>
          <div className={`d-block d-md-none px-3 mt-2`}>
            <SearchProduct />
          </div>
          {/* {!pathname.includes('/app') && !pathname.includes('/onboarding') && (
            <HeaderMenu />
          )} */}
          {ShowHeaderMenu(pathname) && <HeaderMenu />}
        </header>
      </div>
      {fcmCalled && <FcmTokenComp />}
    </div>
  );
}

export default Header;
