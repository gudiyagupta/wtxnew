import Link from 'next/link';
import SellerController from './SellerController';
import { useState, useEffect } from 'react';
import AuthControl from '../auth-control/auth-control';

function Header() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    // getCurrentUser()
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = window.localStorage.getItem('accessToken');
      // console.log("token", token);
      if (token) setLoggedIn(true);

      // else{
      //   window.location.href = "/login"
      // }
    } catch (error) {
      console.log(error);
    }
  }

  // console.log("token", loggedIn);


  return (
    <div>
      <div className="border-bottom">
        <header className="py-lg-5 py-4 border-bottom border-bottom-lg-0">
          <div className="container-fluid">
            <div className="row align-items-center gx-3">
              <div className="col-xl-8 col-lg-8 col-6">
                <div className="d-flex align-items-center">
                  <Link className="navbar-brand d-lg-block" href="/">
                    <img
                      src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                      alt="WTX Logo"
                      width={180}
                    />
                  </Link>
                  <div className=" w-100 ms-4  d-none d-lg-block ">
                    {/* <AsyncSelect placeholder="Search products" loadOptions={searchProducts} onChange={(value: any) => window.location.href = `/product/${value.value}`} /> */}
                  </div>
                </div>
              </div>
              <div className="col-xl-4 col-lg-4 col-6 d-flex align-items-center justify-content-end">
                {!loggedIn ? <AuthControl /> : <SellerController />}
                {/* <div className="btn-hover-box me-4">
                  <div className="btn-hover-box-dropdown p-5">
                    <span className='text-center'><h5>Welcome to WorldTradeX</h5></span>
                    <div style={{ display: "grid", placeContent: "center" }}>
                    </div>
                  </div>
                </div> */}
              </div>
            </div>
          </div>
        </header>
      </div>
    </div>
  );
}

export default Header;
