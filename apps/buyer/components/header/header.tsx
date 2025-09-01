import Link from 'next/link';
import SellerController from './SellerController';
import { useState, useEffect, useRef } from 'react';
import AuthControl from '../auth-control/auth-control';
import { usePathname } from 'next/navigation';
import Sidebar from '../sidebar/Sidebar';
import SearchProduct from '../search-producet/search-product-variant';
import HeaderMenu from '../header-menu/HeaderMenu';
import wtxlogo from '../../assets/wtx-logo.png';
import GlobalLaunchBanner from './launchheader';

function Header() {
  const [loggedIn, setLoggedIn] = useState<string | null>(null);
  const pathname = usePathname();
  const [showBanner, setShowBanner] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(0);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  // Function to check if user is logged in
  const checkLoginStatus = () => {
    if (typeof window !== 'undefined') {
      const token = window.localStorage.getItem('accessToken');

      setLoggedIn(token);
    }
  };

  useEffect(() => {
    console.log('Component mounted or pathname changed'); // Debugging log

    // Check login status when component mounts or pathname changes
    checkLoginStatus();

    // Listener for storage changes
    const handleStorageChange = () => {
      const token = window.localStorage.getItem('accessToken');
      console.log('Token from localStorage on storage change:', token); // Debugging log
      setLoggedIn(token);
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return; // only apply on home

    // set initial banner height
    if (bannerRef.current) {
      setBannerHeight(bannerRef.current.offsetHeight);
    }

    const handleResize = () => {
      if (bannerRef.current) {
        setBannerHeight(bannerRef.current.offsetHeight);
      }
    };

    const handleScroll = () => {
      setShowBanner(window.scrollY === 0);
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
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

      <div
        className="border-bottom common_navbar transition-banner"
        style={{
          transform: showBanner ? 'translateY(0)' : `translateY(-${bannerHeight}px)`,
          transition: 'transform 0.3s ease-in-out',
        }}
      >
        {pathname === "/" && (
          <div ref={bannerRef}>
            <GlobalLaunchBanner />
          </div>
        )}
        <header
          className={`${ShowHeaderMenu(pathname) ? 'pt-lg-4' : 'py-lg-4'
            } pt-4 border-bottom border-bottom-lg-0`}
        >
          <div className="container-fluid">
            <div
              className={`d-flex align-items-center gx-3 ${!pathname.includes('/app') ? ' justify-content-end' : ''
                }`}
            >
              <div>
                <div
                  className={`align-items-center ${pathname.includes('/app') ? 'wtx_logo' : ''
                    }`}
                >
                  <Link className="navbar-brand d-none d-md-block" href="/">
                    <img
                      src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                      alt="WTX Logo"
                      className="responsive-logo"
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
                    <span className='text-center'><h5>Welcome to WorldTradeX</h5></span>
                    <div style={{ display: "grid", placeContent: "center" }}>
                    </div>
                  </div>
                </div> */}
              </div>
            </div>
          </div>
          <div className={`d-block d-md-none px-3 mt-2 mb-2`}>
            <SearchProduct />
          </div>
          {/* {!pathname.includes('/app') && !pathname.includes('/onboarding') && (
            <HeaderMenu />
          )} */}
          {ShowHeaderMenu(pathname) && <HeaderMenu />}
        </header>
      </div>
    </div>
  );
}

export default Header;
