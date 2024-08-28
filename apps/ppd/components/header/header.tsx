'use client'
import Link from 'next/link';
import AuthControl from '../auth-control/auth-control';
import HeaderCartCounter from './headerCartCounter';
import { useEffect, useState } from 'react';

function Header() {
  const [width, setWidth] = useState(1000); // Initialize width to 0 or another default value

  useEffect(() => {
    // Check if window is defined (ensuring this code runs only in the browser)
    if (typeof window !== 'undefined') {
      // Set initial width
      setWidth(window.innerWidth);

      // Define the resize handler
      function handleResize() {
        setWidth(window.innerWidth);
      }

      // Add event listener
      window.addEventListener('resize', handleResize);

      // Clean up the event listener on component unmount
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []); 

  return (
    <div>
      {width < 800 ? (
        <div className="mobile-warning">
          For the best experience with World Trade X, we recommend using the web
          view.
        </div>
      ) : (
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
                  <HeaderCartCounter />
                  <AuthControl />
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
      )}
    </div>
  );
}

export default Header;
