'use client';

import Link from 'next/link';
import Cookies from 'js-cookie';
import footer from '../../data/footer.json';

const BUYER_BASE = process.env.NEXT_PUBLIC_BASE_URL_BUYER ?? '';
const GOX_BASE = process.env.NEXT_PUBLIC_BASE_URL_TRANSX ?? '';

function resolveFooterUrl(link: { url?: string; base?: string; path?: string }): string {
  if (link.base === 'buyer') return `${BUYER_BASE}${link.path ?? ''}`;
  if (link.base === 'gox') return `${GOX_BASE}${link.path ?? ''}`;
  return link.url ?? '';
}

function isExternalUrl(url: string) {
  return url.startsWith('http://') || url.startsWith('https://');
}

function FooterLink({
  href,
  className,
  newTab,
  children,
}: {
  href: string;
  className?: string;
  newTab?: boolean;
  children: React.ReactNode;
}) {
  if (isExternalUrl(href) || newTab) {
    return (
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function PublicFooter() {
  const token = Cookies.get('accessToken');
  const modifiedFooter = footer?.map((section: any) => ({
    ...section,
    links: section?.links?.map((link: any) => {
      const resolved = resolveFooterUrl(link);
      return {
        ...link,
        url:
          ['/app/disputes', '/app/orders']?.includes(resolved) && !token
            ? '/login'
            : resolved,
        newTab: !!link.base,
      };
    }),
  }));

  const leftColumn = modifiedFooter?.slice(0, 3);
  const middleColumn = modifiedFooter?.slice(3, 6);

  return (
    <footer className="footer">
      <div className="container">
        <div className="row justify-content-between py-5">
          <div className="col-lg-4 mb-4 mb-lg-0">
            <h4 className="footer-main-title mb-3">What World TradeX is</h4>
            <p className="footer-description">
              <span className="footer-para">
                The global food system is broken.
              </span>
              <span className="footer-para">
                Farmers produce the world&apos;s food and capture the smallest
                slice of its value. Layers of intermediaries extract margin,
                obscure accountability, and slow the chain to a crawl. Food is
                lost. Traceability is weak. And global hunger persists
                alongside global overproduction.
              </span>
              <span className="footer-para">We&apos;re rebuilding it.</span>
              <span className="footer-para">
                Not as a marketplace. As the operating system for global food
                chain, six integrated apps, one verified network, source to
                settlement.
              </span>
              <span className="footer-para">
                <strong>
                  Buyer · Seller · PPD · GoX · World TradeX PayX · LaborX.
                </strong>{' '}
                One ecosystem.
              </span>
              <span className="footer-para">
                <strong>Verified. Visible. Valued.</strong>
              </span>
            </p>
          </div>

          <div className="col-lg-5">
            <div className="row justify-content-start justify-content-lg-end">
              <div className="col-5 mb-4 mb-md-0">
                {leftColumn?.map((data: any, index: number) => (
                  <div key={index} className="footer-section mb-4">
                    {data.title ? (
                      <h6 className="footer-section-title mb-1">
                        {data.title}
                      </h6>
                    ) : null}
                    <ul className="footer-links">
                      {data.links.map((link: any, linkIndex: number) => {
                        const isPolicyLink =
                          link.text === 'Privacy Policy' ||
                          link.text === 'Terms and Conditions';
                        return (
                          <li
                            key={linkIndex}
                            className="footer-link-item mb-1"
                          >
                            <FooterLink
                              href={link.url}
                              className={`footer-link ${isPolicyLink ? 'footer-bold' : ''}`}
                              newTab={link.newTab}
                            >
                              {link.text}
                            </FooterLink>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="col-6">
                {middleColumn?.map((data: any, index: number) => (
                  <div key={index} className="footer-section mb-4">
                    <h6 className="footer-section-title mb-1">{data.title}</h6>
                    <ul className="footer-links">
                      {data.links.map((link: any, linkIndex: number) => (
                        <li key={linkIndex} className="footer-link-item mb-1">
                          <FooterLink href={link.url} className="footer-link" newTab={link.newTab}>
                            {link.text}
                          </FooterLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-2">
            <div className="footer-app-section">
              <div className="app-badge mb-3">
                <a
                  href="https://apps.apple.com/bj/developer/apple/id284417353?mt=12"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-store-link"
                >
                  <img
                    src="https://cdn.worldtradex.com/img/appstore-btn.svg"
                    alt="Download on the App Store"
                    className="app-badge-img"
                  />
                </a>
              </div>
              <div className="app-badge">
                <a
                  href="https://play.google.com/store/games?hl=en_IN&pli=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="google-play-link"
                >
                  <img
                    src="https://cdn.worldtradex.com/img/googleplay-btn.svg"
                    alt="Get it on Google Play"
                    className="app-badge-img"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="py-3 border-top">
          <div className="row">
            <div className="col-12">
              <p className="mb-0">
                © {new Date().getFullYear()} World TradeX. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;
