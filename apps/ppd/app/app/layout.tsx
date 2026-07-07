'use client';
import Link from 'next/link';
import { AdminMenu } from '../../components/admin-menu/admin-menu';
import SellerController from './seller-controller';
import SearchBar from 'apps/ppd/components/aisearchBar/SearchBar';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import '../../components/chatbotButton/chatbotbutton.css';
import AppTopBanner from 'apps/ppd/components/app-promo/AppTopBanner';

// Nav-to-page transition: content area emerges after nav selection
const pageTransitionVariants = {
  hidden: {
    opacity: 0,
    y: 10,
    scale: 0.997,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.998,
    transition: {
      duration: 0.16,
      ease: [0.4, 0, 1, 1] as [number, number, number, number],
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(0);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Detect screen size once and on resize
    const checkMobile = () => setIsMobile(window.innerWidth < 768); // bootstrap md breakpoint
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // track banner height and hide on first scroll
    const el = bannerRef.current;
    const measure = () => {
      if (el) setBannerHeight(el.offsetHeight || 0);
    };
    measure();
    setShowBanner(typeof window !== 'undefined' ? window.scrollY === 0 : true);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof window !== 'undefined' && (window as any).ResizeObserver && el) {
      resizeObserver = new (window as any).ResizeObserver(() => measure());
      resizeObserver?.observe(el);
    }

    const onScroll = () => setShowBanner(window.scrollY === 0);
    const onResize = () => measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (el) resizeObserver?.unobserve(el);
    };
  }, []);

  return (
    <>
      {/* <PublicHeader /> */}
      <div>
        {/* Banner only shifts up; header remains sticky at top */}
        <div
          className="transition-banner"
          style={{
            transform: showBanner ? 'translateY(0)' : `translateY(-${bannerHeight}px)`,
            transition: 'transform 0.3s ease-in-out',
          }}
        >
          <div ref={bannerRef}>
            {!pathname.includes('/storefront') && <AppTopBanner brand="ppd" />}
          </div>
        </div>
        <nav className="navbar navbar-expand-lg navbar-glass mobile-redirection-popup" style={{borderBottom: '1px solid #D7D7D7'}}>
          <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center w-100">
              <div className="d-flex align-items-center">
                <a
                  className="text-inherit d-block d-xl-none me-2"
                  data-bs-toggle="offcanvas"
                  href="#offcanvasExample"
                  role="button"
                  aria-controls="offcanvasExample"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    fill="currentColor"
                    className="bi bi-text-indent-right"
                    viewBox="0 0 16 16"
                  >
                    <path d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm10.646 2.146a.5.5 0 0 1 .708.708L11.707 8l1.647 1.646a.5.5 0 0 1-.708.708l-2-2a.5.5 0 0 1 0-.708l2-2zM2 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"></path>
                  </svg>
                </a>
                <Link href="/" className="d-block d-xl-none">
                  <img
                    src="https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png"
                    width={180}
                    alt="World TradeX"
                  />
                </Link>
              </div>
              <SellerController />
            </div>
          </div>
          </nav>

        <div className="main-wrapper overflow-x-hidden">
          <nav className="navbar-vertical-nav d-none d-xl-block ">
            <div className="navbar-vertical">
              <div className="px-4 py-3" style={{borderBottom: '1px solid #D7D7D7'}}>
                <Link href="/" className="navbar-brand">
                  <img
                    src="https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png"
                    width={200}
                    alt=""
                  />
                </Link>
              </div>
              <div className="simplebar-wrapper" style={{ margin: '0px' }}>
                <div className="simplebar-height-auto-observer-wrapper">
                  <div className="simplebar-height-auto-observer"></div>
                </div>
                <div className="simplebar-mask">
                  <div
                    className="simplebar-offset"
                    style={{ right: '0px', bottom: '0px' }}
                  >
                    <div
                      className="simplebar-content-wrapper"
                      tabIndex={0}
                      role="region"
                      aria-label="scrollable content"
                    >
                      <AdminMenu />
                    </div>
                  </div>
                </div>
                <div
                  className="simplebar-placeholder"
                  style={{ width: '279px', height: '1066px' }}
                ></div>
              </div>
              <div
                className="simplebar-track simplebar-horizontal"
                style={{ visibility: 'hidden' }}
              >
                <div
                  className="simplebar-scrollbar"
                  style={{ width: '0px', display: 'none' }}
                ></div>
              </div>
              <div
                className="simplebar-track simplebar-vertical"
                style={{ visibility: 'visible' }}
              >
                <div
                  className="simplebar-scrollbar"
                  style={{
                    height: '744px',
                    transform: 'translate3d(0px, 0px, 0px)',
                    display: 'block',
                  }}
                ></div>
              </div>
            </div>
          </nav>

          <nav
            className="navbar-vertical-nav offcanvas offcanvas-start navbar-offcanvac"
            tabIndex={-1}
            id="offcanvasExample"
          >
            <div className="navbar-vertical">
              <div className="px-4 py-3 d-flex justify-content-between align-items-center">
                <Link href="/" className="navbar-brand">
                  <img
                    src="https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png"
                    width={180}
                    alt="World TradeX"
                  />
                </Link>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="offcanvas"
                  aria-label="Close"
                ></button>
              </div>
              <div
                className="navbar-vertical-content flex-grow-1 simplebar-scrollable-y"
                data-simplebar="init"
              >
                <div className="simplebar-wrapper" style={{ margin: '0px' }}>
                  <div className="simplebar-height-auto-observer-wrapper">
                    <div className="simplebar-height-auto-observer"></div>
                  </div>
                  <div className="simplebar-mask">
                    <div
                      className="simplebar-offset"
                      style={{ right: '0px', bottom: '0px' }}
                    >
                      <div
                        className="simplebar-content-wrapper"
                        tabIndex={0}
                        role="region"
                        aria-label="scrollable content"
                        style={{
                          height: '100%',
                          maxHeight: '100%',
                          overflowY: 'auto',
                          overflowX: 'hidden',
                          WebkitOverflowScrolling: 'touch',
                        }}
                      >
                        <AdminMenu />
                      </div>
                    </div>
                  </div>
                  <div
                    className="simplebar-placeholder"
                    style={{ width: '279px', height: '1014px' }}
                  ></div>
                </div>
                <div
                  className="simplebar-track simplebar-horizontal"
                  style={{ visibility: 'hidden' }}
                >
                  <div
                    className="simplebar-scrollbar"
                    style={{ width: '0px', display: 'none' }}
                  ></div>
                </div>
                <div
                  className="simplebar-track simplebar-vertical"
                  style={{ visibility: 'visible' }}
                >
                  <div
                    className="simplebar-scrollbar"
                    style={{
                      height: '782px',
                      transform: 'translate3d(0px, 0px, 0px)',
                      display: 'block',
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </nav>
          <main className="w-100 mt-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.section
                key={pathname}
                className="container-fluid back-content"
                style={{ minHeight: '100vh' }}
                variants={pageTransitionVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                {children}
              </motion.section>
            </AnimatePresence>
          </main>
        </div>
      </div>
      {pathname !== '/' && (
        <div className="ai-search-bar position-fixed bottom-0 end-0 mb-5 me-3">
          <SearchBar />
        </div>
      )}
    </>
  );
}
