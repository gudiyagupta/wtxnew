import { House } from 'react-bootstrap-icons';
const menuItems = require('./../../data/admin_menu.json');

/* eslint-disable-next-line */
export interface AdminNavProps { }

export function AdminNav(props: AdminNavProps) {
  return (
    <nav className='navbar-vertical-nav d-none d-xl-block'>
      <div className='navbar-vertical'>
        <div className='px-4 py-5'>
          <a href='/' className='navbar-brand'>
            <img src='/img/logo.png' alt='WorldTradeX' className='img-fluid' />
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
                      <li className='nav-item'>
                        <a className='nav-link active' href='/app/dashboard'>
                          <div className='d-flex align-items-center'>
                            <span className='nav-link-icon'>
                              <House />
                            </span>
                            <span className='nav-link-text'>Dashboard</span>
                          </div>
                        </a>
                      </li>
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

export default AdminNav;