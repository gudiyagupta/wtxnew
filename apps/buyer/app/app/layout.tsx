'use client';
import Link from 'next/link';
import { AdminMenu } from '../../components/admin-menu/admin-menu';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

import { useEffect, useState, useRef } from 'react';
import '../../components/chatbot-button/chatbotbutton.css';
// import PublicHeader from '../../components/public-header/public-header';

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
  const [showSearch, setShowSearch] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);
  const offcanvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Detect screen size once and on resize
    const checkMobile = () => setIsMobile(window.innerWidth < 768); // bootstrap md breakpoint
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Listen for Bootstrap offcanvas events
  useEffect(() => {
    const offcanvasElement = document.getElementById('offcanvasExampleMobile');
    if (!offcanvasElement) return;

    const handleShow = () => setOffcanvasOpen(true);
    const handleHide = () => setOffcanvasOpen(false);

    offcanvasElement.addEventListener('shown.bs.offcanvas', handleShow);
    offcanvasElement.addEventListener('hidden.bs.offcanvas', handleHide);

    return () => {
      offcanvasElement.removeEventListener('shown.bs.offcanvas', handleShow);
      offcanvasElement.removeEventListener('hidden.bs.offcanvas', handleHide);
    };
  }, []);

  return (
    <>
      {/* <PublicHeader /> */}
      <div>
        {/* <nav className="navbar navbar-expand-lg navbar-glass">
          <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center w-100">
              <div className="d-flex align-items-center">
                <a
                  className="text-inherit d-block d-xl-none me-4"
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
              </div>
              
            </div>
          </div>
        </nav> */}

        <div className="main-wrapper overflow-x-hidden">
          <nav className="navbar-vertical-nav d-none d-xl-block"
            aria-labelledby="offcanvasExampleLabel">
            <div className="navbar-vertical">
              <div className="px-4 pt-4 pb-2">
                <Link href="/" className="navbar-brand">
                  <img
                    src="https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png"
                    width={200}
                    alt="wtx-logo"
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
                    // height: '744px',
                    transform: 'translate3d(0px, 0px, 0px)',
                    display: 'block',
                  }}
                ></div>
              </div>
            </div>
          </nav>

          <nav
            ref={offcanvasRef}
            className="navbar-vertical-nav offcanvas offcanvas-start navbar-offcanvac"
            tabIndex={-1}
            id="offcanvasExampleMobile"
            data-bs-backdrop="static"
          >
            <div className="navbar-vertical">
              <div className="px-4 py-5 d-flex justify-content-between align-items-center">
                <Link href="/" className="navbar-brand">
                  <img
                    src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                    width={170}
                    alt="World TradeX logo"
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
          <main
            className={
              pathname.includes('/orders')
                ? 'w-100 overflow-x-hidden px-2 px-sm-3 px-md-5 mt-2 mt-md-5'
                : pathname.includes('/dashboard')
                ? 'w-100 overflow-x-hidden px-2 px-sm-3 px-md-5 mt-2 mt-md-5'
                : 'w-100 px-0 px-md-4 mt-3 mt-md-5'
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.section
                key={pathname}
                className="container-fluid"
                variants={pageTransitionVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                {children}
              </motion.section>
            </AnimatePresence>
             {/* {pathname !== '/' && (
              <div className="ai-search-bar mb-5">
                <SearchBar />
              </div>
            )} */}
          </main>
        </div>
      </div>
    </>
  );
}
