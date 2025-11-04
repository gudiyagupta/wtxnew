import Link from 'next/link';
import items from '../../data/footer.json';
import { WTX_LOGO } from 'apps/seller/assets';

export function PublicFooter() {
  return (
    <div>
      <>
        <footer className="footer dark-mode footer-background">
          <div className="container pt-lg-4 pb-2 text-white">
            {/* Keep desktop flex but stack on mobile */}
            <div className="d-block d-lg-flex justify-content-around text-center text-lg-start">
              
              {/* Logo + Tagline */}
              <div className="mb-4 mb-lg-0">
                <div className="d-flex align-items-center gap-2 justify-content-center justify-content-lg-start">
                  <Link className="navbar-brand" href="/">
                    <img
                      src={WTX_LOGO}
                      alt="wtx-logo-public-footer"
                      style={{ filter: 'invert(1)' }}
                      width={200}
                    />
                  </Link>
                </div>
                <br />
                <div>
                  <h3 className="text-white">
                    Reach millions of B2B buyers globally
                  </h3>
                </div>
                <hr className="d-none d-lg-block" />
                <div className="fs-7">World TradeX Seller App</div>
              </div>

              {/* Dynamic Menus */}
              {items.map((menu: any, index: number) => (
                <div
                  className="mb-4 mb-lg-0 d-flex flex-column gap-2"
                  key={index}
                >
                  {menu.href ? (
                    <a className="nav-link p-0" href={menu.href}>
                      <h5 className="text-white">{menu.name}</h5>
                    </a>
                  ) : (
                    <h5 className="text-white">{menu.name}</h5>
                  )}

                  {menu?.items?.map((subMenu: any, subIndex: number) => (
                    <a
                      className="nav-link p-0"
                      href={subMenu?.href}
                      key={subIndex}
                    >
                      <span className="cursor-pointer">{subMenu?.name}</span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </footer>

        {/* Bottom Copyright */}
        <div className="py-4 text-center border-top">
          <div className="row justify-content-center">
            <div className="col-auto text-secondary">
              © {new Date().getFullYear()}{' '}
              <Link href="/" className="text-primary">
                World TradeX
              </Link>
              . All rights reserved.
            </div>
          </div>
        </div>
      </>
    </div>
  );
}

export default PublicFooter;
