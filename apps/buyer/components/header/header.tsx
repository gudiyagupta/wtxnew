import AuthControl from '../auth-control/auth-control';

function Header() {
  return (
    <div>
      <div className="border-bottom">
        <header className="py-lg-5 py-4 border-bottom border-bottom-lg-0">
          <div className="container-fluid">
            <div className="row w-100 align-items-center gx-3">
              <div className="col-xl-8 col-lg-8">
                <div className="d-flex align-items-center">
                  <a className="navbar-brand d-none d-lg-block" href="/">
                    <img src="https://cdn.worldtradex.com/img/wtx-logo.png" alt="WTX Logo" width={180} />
                  </a>
                  <div className=" w-100 ms-4  d-none d-lg-block ">
                    {/* <AsyncSelect placeholder="Search products" loadOptions={searchProducts} onChange={(value: any) => window.location.href = `/product/${value.value}`} /> */}
                  </div>
                </div>
              </div>
              <div className="col-xl-4 col-lg-4 d-flex align-items-center justify-content-end">
                <div className="list-inline-item me-9">
                  <a className="text-muted position-relative " href="/cart" role="button" aria-controls="offcanvasRight">
                    <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1={3} y1={6} x2={21} y2={6} />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark">
                      <span className="visually-hidden">unread messages</span>
                    </span>
                  </a>
                </div>
                <AuthControl />
                <div className="btn-hover-box me-4">
                  <div className="btn-hover-box-dropdown p-5">
                    <span className='text-center'><h5>Welcome to WorldTradeX</h5></span>
                    <div style={{ display: "grid", placeContent: "center" }}>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>
    </div>
  );
}

export default Header;