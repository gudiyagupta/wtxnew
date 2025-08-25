import Link from 'next/link';
import { footer } from 'apps/buyer/data/footer';

function Footer() {
  const token = localStorage.getItem('accessToken');
  const modifiedFooter = footer?.map((section: any) => ({
    ...section,
    links: section?.links?.map((link: any) => ({
      ...link,
      url:
        ['/app/disputes', '/app/orders']?.includes(link.url) && !token
          ? '/login'
          : link.url,
    })),
  }));
  return (
    <footer className="footer">
      <div className="container">
        <div className="row justify-content-lg-center g-4 py-4">
          {/* <div className='col-12 col-md-1 col-lg-1'>
          </div> */}
          {modifiedFooter?.map((data: any, index: number) => (
            <div
              className="col-6 col-sm-6 col-md-4 col-sm-4 col-lg-2"
              key={index}
            >
              <h6 className="mb-4 fs-5 ">{data.title}</h6>
              <div className="row">
                <div className="col-12">
                  <ul className="nav flex-column">
                    {data.links.map((link: any, linkIndex: number) => (
                      <li className="nav-item mb-2" key={linkIndex}>
                        <a href={link.url} className="nav-link text-primary">
                          {link.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
          {/* <div className='col-12 col-md-1 col-lg-1'>
          </div> */}
        </div>
        <div className="border-top py-4">
          <div className="row align-items-center justify-content-center">
            {/* <div className="col-lg-3 text-lg-start text-center mb-2 mb-lg-0">
              <ul className="list-inline mb-0">
                <li className="list-inline-item text-dark">Social Media</li>
                <li className="list-inline-item ">
                  <a href="#!" className="text-primary">
                    <i className="bi bi-facebook"></i>
                  </a>
                </li>
                <li className="list-inline-item">
                  <a
                    href="https://www.linkedin.com/company/world-tradex-inc/about/"
                    className="text-primary"
                  >
                    <i className="bi bi-linkedin"></i>
                  </a>
                </li>
                <li className="list-inline-item">
                  <a href="#!" className="text-primary">
                    <i className="bi bi-twitter"></i>
                  </a>
                </li>
                <li className="list-inline-item">
                  <a
                    href="https://instagram.com/worldtrade_x?igshid=OGQ5ZDc2ODk2ZA=="
                    className="text-primary"
                  >
                    <i className="bi bi-instagram"></i>
                  </a>
                </li>
                <li className="list-inline-item">
                  <a href="#!" className="text-primary">
                    <i className="bi bi-youtube"></i>
                  </a>
                </li>
              </ul>
            </div> */}
            <div className="col-lg-3 d-flex gap-4 text-center justify-content-center">
              <Link className="text-primary" href="/privacy-policy">
                Privacy Policy
              </Link>
              <Link className="text-primary" href="/terms">
                Terms and Conditions
              </Link>
            </div>
            <div className="col-lg-6 mt-4 mt-md-0">
              <ul className="list-inline mb-0 text-lg-end text-center">
                <li className="list-inline-item ms-4">
                  <a
                    href="https://apps.apple.com/bj/developer/apple/id284417353?mt=12"
                    target="_blank"
                  >
                    <img
                      src="https://cdn.worldtradex.com/img/appstore-btn.svg"
                      style={{ width: 140 }}
                    />
                  </a>
                </li>
                <li className="list-inline-item">
                  <a
                    href="https://play.google.com/store/games?hl=en_IN&pli=1"
                    target="_blank"
                  >
                    <img
                      src="https://cdn.worldtradex.com/img/googleplay-btn.svg"
                      style={{ width: 140 }}
                    />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-top py-4 text-center">
          <div className="row align-items-center grid-center">
            <div className="flex-column align-items-center text-secondary">
              © {new Date().getFullYear()}{' '}
              <Link href="/" className="text-primary">
                World TradeX
              </Link>
              . All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
