'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import LogoutBtn from './Logout';
import items from '../../data/admin_menu';
import "./admin.css"
import Cookies from 'js-cookie';
export function AdminMenu() {
  const pathname = usePathname();
  
  // prevent user to access site if onboarding isn't done
  useEffect(() => {
    const onBoardingStatus = Cookies.get('onboardedStatus');

    if (onBoardingStatus === 'false') {
      window.location.href = '/onboarding';
    }
  }, []);

  return (
    <div className="simplebar-content" style={{ padding: '0px' }}>
      <ul className="navbar-nav flex-column mt-8">
        <div>
          {items &&
            items.map((item: any, index: number) => {
              return (
                <li
                  className={`nav-item ${
                    pathname === item?.href && 'menu-background rounded'
                  }`}
                  key={index}
                >
                  {item && item.name === 'Dispute Management' ? (
                    <a
                      className="nav-link"
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopenner"
                    >
                      <span className="nav-link-icon">
                        <i
                          className={`bi bi-${item.icon} ${
                            pathname === item?.href && 'menu-active'
                          }`}
                        />
                      </span>
                      <span
                        className={`nav-link-text ${
                          pathname === item?.href && 'menu-active'
                        }`}
                      >
                        {item.name}
                      </span>
                    </a>
                  ) : (
                    <Link className="nav-link" href={item.href}>
                      <div className="d-flex align-items-center">
                        <span className="nav-link-icon">
                          <img
                            height={24}
                            src={
                              pathname === item?.href
                                ? item.iconBlack.src
                                : item?.iconBlack.src
                            }
                          />
                        </span>
                        <span
                          className={`nav-link-text ${
                            pathname === item?.href && 'menu-active'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                    </Link>
                  )}
                </li>
   
              );
            })}
          <LogoutBtn />
        </div>

        <div className="mt-5">
          <li className="nav-item">
            <a
              className="nav-link"
              target="_blank"
              href="https://testflight.apple.com/join/Lqom7mZE"
            >
              <div className="d-flex align-items-center">
                <span className="nav-link-icon">
                  <i className="bi bi-apple" />
                </span>
                <span className="nav-link-text">Apple Store</span>
              </div>
            </a>
          </li>

          <li className="nav-item">
            <a
              className="nav-link"
              target="_blank"
              href="https://appdistribution.firebase.google.com/pub/i/4f8391a88051acde"
            >
              <div className="d-flex align-items-center">
                <span className="nav-link-icon">
                  <i className="bi bi-google-play" />
                </span>
                <span className="nav-link-text">Google Play Store</span>
              </div>
            </a>
          </li>
        </div>
      </ul>
    </div>
  );
}

export default AdminMenu;
