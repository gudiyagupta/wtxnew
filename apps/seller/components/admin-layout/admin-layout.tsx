'use client';

import { storeAllSellers, storePresentSeller, storeUser } from '@wtx/helper';
import { Auth } from 'aws-amplify';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const items = require('./../../data/admin_menu.json');

export interface AdminLayoutProps {
  children: React.ReactNode;
  type?: 'auth'
}

export function AdminLayout(props: AdminLayoutProps) {
  const dispatch = useDispatch()
  const pathname = usePathname();
  const presentSeller = useSelector((store: any) => store?.slice)



  const handleSignOut = () => {
    Auth.signOut()
  }

  return (
    <div>
      {props?.type !== 'auth' ?
        <div>
          <nav className='navbar navbar-expand-lg navbar-glass'>
            <div className='container-fluid'>
              <div className='d-flex justify-content-between align-items-center w-100'>
                <div className='d-flex align-items-center'>

                  <a className='text-inherit d-block d-xl-none me-4' data-bs-toggle='offcanvas' href='#offcanvasExample' role='button' aria-controls='offcanvasExample'>
                    <svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' fill='currentColor' className='bi bi-text-indent-right' viewBox='0 0 16 16'>
                      <path d='M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm10.646 2.146a.5.5 0 0 1 .708.708L11.707 8l1.647 1.646a.5.5 0 0 1-.708.708l-2-2a.5.5 0 0 1 0-.708l2-2zM2 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z'></path>
                    </svg>
                  </a>
                </div>
                <div>
                  <ul className='list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0'>
                    <li className='dropdown ms-4'>
                      <a href='#' role='button' data-bs-toggle='dropdown' aria-expanded='false'>
                        {

                        }
                        <img src='https://cdn.worldtradex.com/img/logo.png' width={200} alt='' className='avatar avatar-md rounded-circle' />
                      </a>
                      <div className='dropdown-menu dropdown-menu-end p-0'>
                        <div className='border-top px-1 py-1'>
                          <div>
                            <ul className='list-unstyled px-2 py-3'>
                              <li>

                              </li>
                            </ul>
                            <ul className='list-unstyled py-3'>
                              <li>
                                <Link className='dropdown-item' href='/app/profile'>
                                  Profile
                                </Link>
                              </li>
                              <li>
                                <div className='dropdown-item' onClick={() => handleSignOut()}>
                                  Log Out
                                </div>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </nav>

          <div className='main-wrapper'>
            <nav className='navbar-vertical-nav d-none d-xl-block '>
              <div className='navbar-vertical'>
                <div className='px-4 py-5'>
                  <a href='../index.html' className='navbar-brand'>
                    <img src='https://cdn.worldtradex.com/img/logo.png' width={200} alt='' />
                  </a>
                </div>
                <div className='navbar-vertical-content flex-grow-1' data-simplebar='init'><div className='simplebar-wrapper' style={{ margin: '0px' }}><div className='simplebar-height-auto-observer-wrapper'><div className='simplebar-height-auto-observer'></div></div><div className='simplebar-mask'><div className='simplebar-offset' style={{ right: '0px', bottom: '0px' }}><div className='simplebar-content-wrapper' tabIndex={0} role='region' aria-label='scrollable content'><div className='simplebar-content' style={{ padding: '0px' }}>
                  <ul className='navbar-nav flex-column' id='sideNavbar'>
                    {
                      items && items.map((item: any, index: number) => {
                        return (
                          <li className='nav-item' key={index}>
                            <a className={`nav-link ${item.href == pathname ? 'active' : ''}`} href={item.href}>
                              <div className='d-flex align-items-center'>
                                <span className='nav-link-icon'><i className={`bi bi-${item.icon}`} /></span>
                                <span className='nav-link-text'>{item.name}</span>
                              </div>
                            </a>
                          </li>
                        )
                      })
                    }
                  </ul>
                </div></div></div></div><div className='simplebar-placeholder' style={{ width: '279px', height: '1066px' }}></div></div><div className='simplebar-track simplebar-horizontal' style={{ visibility: 'hidden' }}><div className='simplebar-scrollbar' style={{ width: '0px', display: 'none' }}></div></div><div className='simplebar-track simplebar-vertical' style={{ visibility: 'visible' }}><div className='simplebar-scrollbar' style={{ height: '744px', transform: 'translate3d(0px, 0px, 0px)', display: 'block' }}></div></div></div>
              </div>
            </nav>

            <nav className='navbar-vertical-nav offcanvas offcanvas-start navbar-offcanvac' tabIndex={-1} id='offcanvasExample'>
              <div className='navbar-vertical'>
                <div className='px-4 py-5 d-flex justify-content-between align-items-center'>
                  <a href='../index.html' className='navbar-brand'>
                    <img src='../assets/images/logo/freshcart-logo.svg' alt='' />
                  </a>
                  <button type='button' className='btn-close' data-bs-dismiss='offcanvas' aria-label='Close'></button>
                </div>
                <div className='navbar-vertical-content flex-grow-1 simplebar-scrollable-y' data-simplebar='init'><div className='simplebar-wrapper' style={{ margin: '0px' }}><div className='simplebar-height-auto-observer-wrapper'><div className='simplebar-height-auto-observer'></div></div><div className='simplebar-mask'><div className='simplebar-offset' style={{ right: '0px', bottom: '0px' }}><div className='simplebar-content-wrapper' tabIndex={0} role='region' aria-label='scrollable content' style={{ height: '100%', overflow: 'hidden scroll' }}><div className='simplebar-content' style={{ padding: '0px' }}>
                  <ul className='navbar-nav flex-column'>
                    {
                      items && items.map((item: any, index: number) => {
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
                </div></div></div></div><div className='simplebar-placeholder' style={{ width: '279px', height: '1014px' }}></div></div><div className='simplebar-track simplebar-horizontal' style={{ visibility: 'hidden' }}><div className='simplebar-scrollbar' style={{ width: '0px', display: 'none' }}></div></div><div className='simplebar-track simplebar-vertical' style={{ visibility: 'visible' }}><div className='simplebar-scrollbar' style={{ height: '782px', transform: 'translate3d(0px, 0px, 0px)', display: 'block' }}></div></div></div>
              </div>
            </nav>
            <main className='main-content-wrapper mt-14'>
              <section className='container'>
                {props?.children}
              </section>
            </main>
          </div>
        </div>

        :

        <div className='d-flex align-items-center bg-auth border-top border-top-2 border-primary vh-100' data-gr-ext-installed='' >
          <div className='container'>
            <div className='row align-items-center'>
              <div className='col-12 col-md-6 offset-xl-2 offset-md-1 order-md-2 mb-5 mb-md-0'>
                <div className='text-center'>
                  <img src='https://dashkit.goodthemes.co/assets/img/illustrations/happiness.svg' alt='...' className='img-fluid' />
                </div>
              </div>
              {props?.children}
            </div>
          </div>
        </div>
      }
    </div>
  );
}

export default AdminLayout;