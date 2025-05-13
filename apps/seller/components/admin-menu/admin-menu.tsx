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

  // prevent user to access site if onboarding isn't done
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
                  <Link className="nav-link" href={item.href} target='_self'>
                    <div className="d-flex align-items-center">
                      <span className="nav-link-icon">
                        <img
                          src={
                            pathname === item?.href || isHovered === index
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
        {/* <LogoutBtn /> */}
      </ul>
    </div>
  );
}

export default AdminMenu;
