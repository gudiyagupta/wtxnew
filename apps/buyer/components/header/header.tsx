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
import Cookies from 'js-cookie';
import AppTopBanner from '../app-promo/AppTopBanner';
function Header() {
 const [loggedIn, setLoggedIn] = useState<boolean>(false);

  const pathname = usePathname();
  const [showBanner, setShowBanner] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  // Function to check if user is logged in
  const checkLoginStatus = () => {
  if (typeof window !== "undefined") {
    const token = Cookies.get("accessToken"); 
    setLoggedIn(!!token); 
  }
};

  useEffect(() => {
    // Check login status when component mounts or pathname changes
    checkLoginStatus();

    // Listener for storage changes
    const handleStorageChange = () => {
      const token = Cookies.get('accessToken');
      setLoggedIn(!!token);
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [pathname]);

  useEffect(() => {
    // Track combined height of AppTopBanner + (optional) GlobalLaunchBanner dynamically on all routes
    const el = bannerRef.current;
    const measure = () => {
      if (el) setBannerHeight(el.offsetHeight || 0);
    };

    // Initial measure and initial scroll state
    measure();
    setShowBanner(typeof window !== 'undefined' ? window.scrollY === 0 : true);

    // ResizeObserver to capture content/visibility changes (e.g., mobile banner mounts later)
    let resizeObserver: ResizeObserver | null = null;
    if (typeof window !== 'undefined' && (window as any).ResizeObserver && el) {
      resizeObserver = new (window as any).ResizeObserver(() => measure());
      resizeObserver?.observe(el);
    }

    const handleResize = () => measure();
    const handleScroll = () => setShowBanner(window.scrollY === 0);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (el) resizeObserver?.unobserve(el);
    };
  }, [pathname]);

  useEffect(() => {
    // Collapse the mobile header menu whenever the route changes
    setMobileMenuOpen(false);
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
       
        <div ref={bannerRef}>
          {/* Mobile-only app banner at very top */}
          <AppTopBanner />
          {/* Global launch banner only on home, below app banner */}
          {pathname === "/" && <GlobalLaunchBanner />}
        </div>
        <header
          className={`${ShowHeaderMenu(pathname) ? 'pt-lg-3' : 'py-3'
            }  border-bottom border-bottom-lg-0 ${pathname === '/' ? 'new-header-css' : ''}`}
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
                  <Link href='' className="navbar-brand d-none d-md-block" onClick={()=>{
                    window.location.href="/"
                  }}>
                    <img
                      src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                      alt="WTX Logo"
                      style={{ width: '192px', height: '44px' ,paddingLeft:"7px"}}
                      className="responsive-logo"
                    />
                  </Link>
                  <Link className="d-block d-md-none" href="" 
                  onClick={()=>{
                    window.location.href="/"
                  }}>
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
          {(pathname !== '/' || ShowHeaderMenu(pathname)) && (
            <div className={`d-block d-md-none px-3 mt-2 mb-2`}>
              <div className="d-flex align-items-center gap-2 buyer-mobile-header-bar">
                {/* Hamburger sits to the left of the search bar and toggles the
                    header menu, which is collapsed on mobile widths. */}
                {ShowHeaderMenu(pathname) && (
                  <button
                    type="button"
                    className="buyer-mobile-menu-toggle"
                    aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={mobileMenuOpen}
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                  >
                    <i
                      className={`bi ${mobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`}
                    />
                  </button>
                )}
                {pathname !== '/' && (
                  <div className="flex-grow-1 buyer-mobile-search-cell">
                    <SearchProduct />
                  </div>
                )}
              </div>
            </div>
          )}
          {/* {!pathname.includes('/app') && !pathname.includes('/onboarding') && (
            <HeaderMenu />
          )} */}
          {ShowHeaderMenu(pathname) && (
            <HeaderMenu isMobileOpen={mobileMenuOpen} />
          )}
        </header>
      </div>
    </div>
  );
}

export default Header;
