"use client"
import Tabs from '../tabs/tabs';
import styles from './header.module.css';
import { usePathname } from 'next/navigation';
import data from "../../public/data/cart.json"
import categories from "../../public/data/categories.json"
/* eslint-disable-next-line */
export interface HeaderProps { }

export function Header(props: HeaderProps) {
  const pathname = usePathname();
  console.log("path", pathname);
  return (
    <div className={styles['container']}>
      <div className="border-bottom ">
        {pathname === "/" || pathname == "/proculers" ?
          <Tabs /> : <></>}
        <div className="py-5">
          <div className="container">
            <div className="row w-100 align-items-center gx-lg-2 gx-0">
              <div className="col-xxl-2 col-lg-3">
                <a className="navbar-brand d-none d-lg-block" href="/">
                  <img src="https://buy.dev.worldtradex.com/images/Logo2.png" alt="eCommerce HTML Template" width={180} />
                </a>
                <div className="d-flex justify-content-between w-100 d-lg-none">
                  <a className="navbar-brand" href="../index.html">
                    <img src="https://buy.dev.worldtradex.com/images/Logo2.png" alt="eCommerce HTML Template" />
                  </a>
                  <div className="d-flex align-items-center lh-1">
                    <div className="list-inline me-4">
                      <div className="list-inline-item">
                        <a href="#!" className="text-muted" data-bs-toggle="modal" data-bs-target="#userModal">
                          <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-user">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx={12} cy={7} r={4} />
                          </svg>
                        </a>
                      </div>
                      <div className="list-inline-item">
                        <a className="text-muted position-relative " data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" href="#offcanvasExample" role="button" aria-controls="offcanvasRight">
                          <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1={3} y1={6} x2={21} y2={6} />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                          </svg>
                          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success">
                            1
                            <span className="visually-hidden">unread messages</span>
                          </span>
                        </a>
                      </div>
                    </div>
                    {/* Button */}
                    <button className="navbar-toggler collapsed" type="button" data-bs-toggle="offcanvas" data-bs-target="#navbar-default" aria-controls="navbar-default" aria-label="Toggle navigation">
                      <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} fill="currentColor" className="bi bi-text-indent-left text-primary" viewBox="0 0 16 16">
                        <path d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm.646 2.146a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1 0 .708l-2 2a.5.5 0 0 1-.708-.708L4.293 8 2.646 6.354a.5.5 0 0 1 0-.708zM7 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm-5 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-xxl-5 col-lg-5 d-none d-lg-block">
                <form action="#">
                  <div className="input-group ">
                    <input className="form-control rounded" type="search" placeholder="Search for products" />
                    <span className="input-group-append">
                      <button className="btn bg-white border border-start-0 ms-n10 rounded-0 rounded-end" type="button">
                        <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-search">
                          <circle cx={11} cy={11} r={8} />
                          <line x1={21} y1={21} x2="16.65" y2="16.65" />
                        </svg>
                      </button>
                    </span>
                  </div>
                </form>
              </div>
              <div className="col-md-2 col-xxl-3 d-none d-lg-block">
                {/* Button trigger modal */}
              </div>
              <div className="col-md-2 col-xxl-2 text-end d-none d-lg-block">
                <div className="list-inline">
                  {/* Notification button */}
                  <div className="list-inline-item me-5">
                    <a className="text-muted position-relative " data-bs-toggle="dropdown" href="#" role="button" aria-controls="offcanvasRight">
                      <i className="bi bi-bell fs-5" />
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success">
                        3
                        <span className="visually-hidden">unread messages</span>
                      </span>
                    </a>
                    <div className="dropdown-menu dropdown-menu-start dropdown-menu-lg p-0 border-0 float-start" data-bs-popper="static">
                      <div className="border-bottom p-5 d-flex
                            justify-content-between align-items-center">
                        <div>
                          <h5 className="mb-1">Notifications</h5>
                          <p className="mb-0 small">You have 3 unread messages</p>
                        </div>

                      </div>
                      <div data-simplebar="init" style={{ height: 250 }} className="simplebar-scrollable-y"><div className="simplebar-wrapper" style={{ margin: 0 }}><div className="simplebar-height-auto-observer-wrapper"><div className="simplebar-height-auto-observer" /></div><div className="simplebar-mask"><div className="simplebar-offset" style={{ right: 0, bottom: 0 }}><div className="simplebar-content-wrapper" tabIndex={0} role="region" aria-label="scrollable content" style={{ height: '100%', overflow: 'hidden scroll' }}><div className="simplebar-content" style={{ padding: 0 }}>
                        {/* List group */}
                        <ul className="list-group list-group-flush notification-list-scroll fs-6">
                          {/* List group item */}
                          <li className="list-group-item px-5 py-4 list-group-item-action">
                            <a href="#!" className="text-muted">
                              <div className="d-flex">
                                <img src="https://freshcart.codescandy.com/assets/images/avatar/avatar-1.jpg" alt="image" className="avatar avatar-md rounded-circle " />
                                <div className="ms-4">
                                  <p className="mb-1">
                                    <span className="text-dark">Your order is placed</span> waiting for shipping
                                  </p>
                                  <span><svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-clock text-muted" viewBox="0 0 16 16">
                                    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
                                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
                                  </svg><small className="ms-2">1 minute ago</small></span>
                                </div>
                              </div>
                            </a>
                          </li>
                          <li className="list-group-item  px-5 py-4 list-group-item-action">
                            <a href="#!" className="text-muted">
                              <div className="d-flex">
                                <img src="https://freshcart.codescandy.com/assets/images/avatar/avatar-5.jpg" alt="image" className="avatar avatar-md rounded-circle " />
                                <div className="ms-4">
                                  <p className="mb-1">
                                    <span className="text-dark">Jitu Chauhan </span> answered to your pending order list with notes
                                  </p>
                                  <span><svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-clock text-muted" viewBox="0 0 16 16">
                                    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
                                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
                                  </svg><small className="ms-2">2 days ago</small></span>
                                </div>
                              </div>
                            </a>
                          </li>
                          <li className="list-group-item px-5 py-4 list-group-item-action">
                            <a href="#!" className="text-muted">
                              <div className="d-flex">
                                <img src="https://freshcart.codescandy.com/assets/images/avatar/avatar-3.jpg" alt="image" className="avatar avatar-md rounded-circle " />
                                <div className="ms-4">
                                  <p className="mb-1">
                                    <span className="text-dark">You have new messages</span> 2 unread messages
                                  </p>
                                  <span><svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-clock text-muted" viewBox="0 0 16 16">
                                    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
                                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
                                  </svg><small className="ms-2">3 days ago</small></span>
                                </div>
                              </div>
                            </a>
                          </li>
                        </ul>
                      </div></div></div></div><div className="simplebar-placeholder" style={{ width: 352, height: 286 }} /></div><div className="simplebar-track simplebar-horizontal" style={{ visibility: 'hidden' }}><div className="simplebar-scrollbar" style={{ width: 0, display: 'none' }} /></div><div className="simplebar-track simplebar-vertical" style={{ visibility: 'visible' }}><div className="simplebar-scrollbar" style={{ height: 218, display: 'block', transform: 'translate3d(0px, 0px, 0px)' }} /></div></div>
                      <div className="border-top px-5 py-4 text-center">
                        <a href="/notifications" className=" ">
                          View All
                        </a>
                      </div>
                    </div>
                  </div>
                  {/* User button */}
                  <div className="list-inline-item me-5">
                    <a href="" className="text-muted" data-bs-toggle="dropdown">
                      <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-user">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx={12} cy={7} r={4} />
                      </svg>
                    </a>
                    <ul className="dropdown-menu dropdown-menu-end dropdown-menu-lg-start">
                      {/* <li><span className="dropdown-item-text"></span></li> */}
                      <li><a className="dropdown-item" href="/profile">My Profile</a></li>
                      <li><a className="dropdown-item btn-primary" href="/orders">My Orders</a></li>
                      <li><a className="dropdown-item btn-primary" href="/chat">Chats</a></li>
                      <li><a className="dropdown-item btn-primary" href="/orders">Account Settings</a></li>
                      <li><hr className="dropdown-divider" /></li>
                      <li><a className="dropdown-item" href="#">Logout</a></li>
                    </ul>
                  </div>
                  {/* Cart button */}
                  <div className="list-inline-item me-5">
                    <a className="text-muted position-relative " data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" href="#offcanvasExample" role="button" aria-controls="offcanvasRight">
                      <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1={3} y1={6} x2={21} y2={6} />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success">
                        1
                        <span className="visually-hidden">unread messages</span>
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <nav className="navbar navbar-expand-lg navbar-light navbar-default py-0 pb-lg-4 " aria-label="Offcanvas navbar large">
          <div className="container">
            <div className="offcanvas offcanvas-start" tabIndex={-1} id="navbar-default" aria-labelledby="navbar-defaultLabel">
              <div className="offcanvas-header pb-1">
                <a href="./index.html"><img src="https://freshcart.codescandy.com/assets/images/logo/freshcart-logo.svg" alt="eCommerce HTML Template" /></a>
                <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" />
              </div>
              <div className="offcanvas-body">
                <div className="d-block d-lg-none mb-4">
                  <form action="#">
                    <div className="input-group ">
                      <input className="form-control rounded" type="search" placeholder="Search for products" />
                      <span className="input-group-append">
                        <button className="btn bg-white border border-start-0 ms-n10 rounded-0 rounded-end" type="button">
                          <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-search">
                            <circle cx={11} cy={11} r={8} />
                            <line x1={21} y1={21} x2="16.65" y2="16.65" />
                          </svg>
                        </button>
                      </span>
                    </div>
                  </form>
                  <div className="mt-2">
                    <button type="button" className="btn  btn-outline-gray-400 text-muted w-100 " data-bs-toggle="modal" data-bs-target="#locationModal">
                      <i className="feather-icon icon-map-pin me-2" />Pick Location
                    </button>
                  </div>
                </div>
                <div className="d-block d-lg-none mb-4">
                  <a className="btn btn-primary w-100 d-flex justify-content-center align-items-center" data-bs-toggle="collapse" href="#collapseExample" role="button" aria-expanded="false" aria-controls="collapseExample">
                    <span className="me-2"><svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="feather feather-grid">
                      <rect x={3} y={3} width={7} height={7} />
                      <rect x={14} y={3} width={7} height={7} />
                      <rect x={14} y={14} width={7} height={7} />
                      <rect x={3} y={14} width={7} height={7} />
                    </svg></span> All Categories
                  </a>
                  <div className="collapse mt-2" id="collapseExample">

                    <div className="card card-body">
                      <ul className="mb-0 list-unstyled">
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Dairy, Bread &amp; Eggs</a></li>
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Snacks &amp; Munchies</a></li>
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Fruits &amp; Vegetables</a></li>
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Cold Drinks &amp; Juices</a></li>
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Breakfast &amp; Instant Food</a></li>
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Bakery &amp; Biscuits</a></li>
                        <li><a className="dropdown-item" href="../pages/shop-grid.html">Chicken, Meat &amp; Fish</a></li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="dropdown me-3 d-none d-lg-block">
                  <button className="btn btn-primary px-6 " type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false">
                    <span className="me-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-grid">
                        <rect x={3} y={3} width={7} height={7} />
                        <rect x={14} y={3} width={7} height={7} />
                        <rect x={14} y={14} width={7} height={7} />
                        <rect x={3} y={14} width={7} height={7} />
                      </svg></span> All Categories
                  </button>
                  <ul className="dropdown-menu dropdown-menu-lg">
                    {categories.map((data, index) => (
                      <> <li className="dropdown-menu-list" key={index}>
                        <a href="javascript:void(0)" className="dropdown-item d-flex justify-content-between mb-1 py-1 ">
                          <div>
                            {/* <span className={`feather-icon ${data.icon}`} /> */}
                            <span className="ms-1">{data.title}</span>
                          </div>
                          <div>
                            <i className="feather-icon icon-chevron-right" />
                          </div>
                        </a>
                        <div className="dropdown-menu-list-submenu">
                          <div>
                            <ul className="list-unstyled">
                              {
                                data.subcategories.map((data) => (
                                  <>
                                    <li>
                                      <a href="javascript:void(0)" className="dropdown-item">{data}</a>
                                    </li>
                                  </>
                                ))
                              }

                            </ul>
                          </div>
                          <div>
                          </div>
                        </div>
                      </li></>
                    ))

                    }
                  </ul>
                </div>
                <div className="d-flex align-items-center gap-5 ms-2">
                  <a className={styles.headerLink}>Ready to ship</a>
                  <a className={styles.headerLink}>Sell on World trade X</a>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>


      {/* CART */}
      <div className="offcanvas offcanvas-end" tabIndex={-1} id="offcanvasRight" aria-labelledby="offcanvasRightLabel">
        <div className="offcanvas-header border-bottom">
          <div className="text-start">
            <h5 id="offcanvasRightLabel" className="mb-0 fs-4">Shop Cart</h5>
          </div>
          <button type="button" className="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close" />
        </div>
        <div className="offcanvas-body">
          <div>
            <ul className="list-group list-group-flush">
              {
                data.map((cart) => (
                  <>
                    <li className="list-group-item py-3 ps-0 border-top">
                      {/* row */}
                      <div className="row align-items-center">
                        <div className="col-6 col-md-6 col-lg-7">
                          <div className="d-flex">
                            <img src={cart.image} alt="Ecommerce" className="icon-shape icon-xxl" />
                            <div className="ms-3">
                              {/* title */}
                              <a href="./pages/shop-single.html" className="text-inherit">
                                <h6 className="mb-0">{cart.name}</h6>
                              </a>
                              {/* text */}
                              <div className="mt-2 small lh-1"> <a href="#!" className="text-decoration-none text-inherit"> <span className="me-1 align-text-bottom">
                                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-trash-2 text-success">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2">
                                  </path>
                                  <line x1={10} y1={11} x2={10} y2={17} />
                                  <line x1={14} y1={11} x2={14} y2={17} />
                                </svg></span><span className="text-muted">Remove</span></a></div>
                            </div>
                          </div>
                        </div>
                        {/* input group */}
                        <div className="col-4 col-md-3 col-lg-3">
                          {/* input */}
                          {/* input */}
                          <div className="input-group input-spinner  ">
                            <input type="button" defaultValue="-" className="button-minus  btn  btn-sm " data-field="quantity" />
                            <input type="number" step={1} max={10} defaultValue={1} name="quantity" className="quantity-field form-control-sm form-input   " />
                            <input type="button" defaultValue="+" className="button-plus btn btn-sm " data-field="quantity" />
                          </div>
                        </div>
                        {/* price */}
                        <div className="col-2 text-lg-end text-start text-md-end col-md-2">
                          <span className="fw-bold">{cart.price}</span>
                        </div>
                      </div>
                    </li>
                  </>
                ))

              }
            </ul>
            {/* btn */}
            <div className="d-flex justify-content-between mt-4">
              <a></a>
              <a href="/cart" className="btn btn-dark">Go to cart</a>
            </div>
          </div>
        </div>
      </div>
      {/* CART ENDS */}
    </div>
  );
}

export default Header;
