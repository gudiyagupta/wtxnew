'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import LogoutBtn from './Logout';
import items from '../../data/admin_menu';

export function AdminMenu() {
  const pathname = usePathname();

  const [isHovered, setIsHovered] = useState();

  const handleMouseEnter = (index: any) => {
    setIsHovered(index);
  };

  const handleMouseLeave = (index: any) => {
    setIsHovered(index);
  };

  useEffect(() => {
    const onBoardingStatus = window.localStorage.getItem('onboardedStatus');
    if (onBoardingStatus === 'false') {
      window.location.href = '/onboarding';
    }
  }, []);

  return (
    <div className="simplebar-content" style={{ padding: '0px' }}>
      <ul className="navbar-nav flex-column">
        <div>
          {items &&
            items.map((item: any, index: number) => {
              return (
                <li
                  className={`nav-item ${
                    pathname === item?.href && 'menu-background rounded'
                  }`}
                  key={index}
                  onMouseEnter={() => handleMouseEnter(index)}
                  onMouseLeave={() => handleMouseLeave(index)}
                >
                  <Link className="nav-link" href={item.href}>
                    <div className="d-flex align-items-center">
                      <span className="nav-link-icon">
                        <img
                          src={
                            (pathname === item?.href || isHovered === index)
                              ? item.iconWhite.src
                              : item?.iconBlack.src
                          }
                        />
                        {/* <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          width="50"
                          height="50"
                          onMouseEnter={handleMouseEnter}
                          onMouseLeave={handleMouseLeave}
                        >
                          <path
                            fill={isHovered ? 'red' : 'black'}
                            d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 16.248V15h2v3.248c-.331.063-.672.096-1 .096s-.669-.033-1-.096zm6.741-6.13L15 11.75v-4.62l2.742-1.37c.295.536.481 1.141.481 1.79v2.728c0 .651-.191 1.251-.519 1.763zm-11.482 0c-.328-.512-.519-1.112-.519-1.763V6.77c0-.649.189-1.248.518-1.76L8 7.13v4.62l-2.741 1.372zm4.726-6.128l-.743-.74-3.87 3.872-.797-.796 4.667-4.664.743.74-1.26 1.258c.431.347.824.75 1.259 1.146l1.16-1.147.743.74-1.162 1.151c1.486 1.138 3.276 2.508 4.891 4.017l-1.17 1.17c-2.016-1.38-3.815-2.672-5.28-3.782l-1.182 1.179-.743-.74 1.194-1.19c-1.65-1.54-3.387-3.045-5.059-4.562l1.177-1.177c1.215 1.41 2.916 3.076 5.148 5.31l-1.182 1.181z"
                          />
                        </svg> */}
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
                </li>
              );
            })}
        </div>

        {/* <div className="mt-5">
       <li className="nav-item">
          <a className="nav-link" target="_blank" href="https://testflight.apple.com/join/Lqom7mZE">
            <div className="d-flex align-items-center">
              <span className="nav-link-icon"><i className="bi bi-apple" /></span>
              <span className="nav-link-text">Apple Store</span>
            </div>
          </a>
        </li>

        <li className="nav-item">
          <a className="nav-link" target="_blank" href="https://appdistribution.firebase.google.com/pub/i/4f8391a88051acde">
            <div className="d-flex align-items-center">
              <span className="nav-link-icon"><i className="bi bi-google-play" /></span>
              <span className="nav-link-text">Google Play Store</span>
            </div>
          </a>
        </li>
       </div> */}
        <LogoutBtn />
      </ul>
    </div>
  );
}

export default AdminMenu;
