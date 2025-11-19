'use client';
// third party
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
// custom
import { AdminMenu } from '../../components/admin-menu/admin-menu';
import SellerController from './seller-controller';
import { WTX_LOGO } from 'apps/seller/assets';
import SearchBar from 'apps/seller/components/aisearchBar/SearchBar';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, X } from 'lucide-react';
import '../../components/chatbotButton/chatbotbutton.css';
import AppTopBanner from 'apps/seller/components/app-promo/AppTopBanner';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const normalizedPath = pathname?.replace(/\/$/, '') ?? '';
  const title =
    normalizedPath === '/app/review'
      ? 'Customer Ratings & Reviews'
      : normalizedPath.startsWith('/app/review/')
      ? 'Product Review'
      : null;
  const showBackButton = title !== null && normalizedPath !== '/app/review';
  const showReviewHeader = Boolean(title);


  const [isMobile, setIsMobile] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [open, setOpen] = useState(false);
  const offcanvasRef = useRef<HTMLDivElement | null>(null);
  const isTrainingRoute = pathname?.startsWith('/app/training') || pathname?.startsWith('/app/review');
  useEffect(() => {
    // Detect screen size once and on resize
    const checkMobile = () => setIsMobile(window.innerWidth < 768); // bootstrap md breakpoint
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        offcanvasRef.current &&
        !offcanvasRef.current.contains(event.target as Node)
      ) {
        setOpen(false); // close menu if clicked outside
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  if (pathname === '/') return null;
  return (
    <>
      {/* <PublicHeader /> */}
      <div>
        {/* App banner above header */}
        {!pathname.includes('/seller-storefront') && <AppTopBanner brand="seller" />}
        <nav className="navbar navbar-expand-lg navbar-glass mobile-redirection-popup">
          <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center w-100">
              <div className="d-flex align-items-center">
                <a
                  className="text-inherit d-block d-xl-none me-1"
                  role="button"
                  onClick={() => setOpen(true)}
                // data-bs-toggle="offcanvas"
                // href="#offcanvasExample"
                // role="button"
                // aria-controls="offcanvasExample"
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
              {showReviewHeader && (
                <div className="d-flex align-items-center gap-2">
                  {showBackButton && (
                    <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none d-flex align-items-center text-dark fs-5"
                      aria-label="Go back"
                      onClick={() => router.back()}
                    >
                      <ArrowLeft size={20} strokeWidth={2.5} className="text-dark" />
                    </button>
                  )}
                  <span className="fw-semibold text-dark fs-5">{title}</span>
                </div>
              )}
              </div>
              <SellerController />
            </div>
          </div>
        </nav>

        {/* navbar -web */}
        <div className="main-wrapper">
          <nav className="navbar-vertical-nav d-none d-xl-block ">
            <div className="navbar-vertical z-1">
              <div className="px-4 py-5">
                <Link href="/" className="navbar-brand">
                  <img src={WTX_LOGO} width={200} alt="wtx-logo" />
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

          {/* navbar - mobile */}
          <nav
            ref={offcanvasRef}
            className={`navbar-vertical-nav offcanvas offcanvas-start navbar-offcanvac ${
              open ? 'show' : ''
              }`}
            style={{
              display: open ? 'block' : 'none', // hide completely
              zIndex: open ? 1055 : -1,
            }}
          >
            <div className="navbar-vertical">
              <div className="px-4 py-5 d-flex justify-content-between align-items-center">
                <Link href="/" className="navbar-brand">
                  <img src="../assets/images/logo/freshcart-logo.svg" alt="" />
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-close"
                // data-bs-dismiss="offcanvas"
                // aria-label="Close"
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
                        style={{ height: '100%', overflow: 'hidden' }}
                        onClick={() => setOpen(false)}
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

          <main className="w-100">
            <section
              className="container-fluid back-content "
              style={{
                height: '100vh',
                backgroundColor: isTrainingRoute ? '#ffffff' : undefined,
              }}
            >
              {children}
            </section>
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
