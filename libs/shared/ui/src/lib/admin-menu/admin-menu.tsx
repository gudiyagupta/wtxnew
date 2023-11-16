'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface AdminMenuProps {
  items?: []
}

export function AdminMenu(props: AdminMenuProps) {
  const pathname = usePathname();

  return (
    <nav className='navbar-vertical-nav d-none d-xl-block'>
      <div className='navbar-vertical'>
        <div className='px-4 py-5'>
          <a href='/' className='navbar-brand'>
            <img src='https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png' alt='WorldTradeX' className='img-fluid' />
          </a>
        </div>
        <div className='navbar-vertical-content flex-grow-1 simplebar-scrollable-y'>
          <div className='simplebar-wrapper'>
            <div className='simplebar-height-auto-observer-wrapper'>
              <div className='simplebar-height-auto-observer'></div>
            </div>
            <div className='simplebar-mask'>
              <div className='simplebar-offset'>
                <div className='simplebar-content-wrapper'>
                  <div className='simplebar-content'>
                    <ul className='navbar-nav flex-column'>
                      {
                        props.items && props.items.map((item: any, index: number) => {
                          return (
                            <li className='nav-item' key={index}>
                              <Link className={`nav-link ${item.href == pathname ? 'active' : ''}`} href={item.href}>
                                <div className='d-flex align-items-center'>
                                  <span className='nav-link-icon'>
                                    <i className={`bi bi-${item.icon}`} />
                                  </span>
                                  <span className='nav-link-text'>{item.name}</span>
                                </div>
                              </Link>
                            </li>
                          )
                        })
                      }
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AdminMenu;