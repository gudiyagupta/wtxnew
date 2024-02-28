/* eslint-disable react/no-unescaped-entities */
'use client';

import { useRouter } from 'next/navigation';

export default function RegisterControl() {
  const router = useRouter();
  return (
    <div
      className="col-12 col-md-12 col-xl-12 sign_up_container p-4"
      //   style={{ height: 'auto' }}
    >
      <div
        className="row bg-white col-12 col-md-6 col-xl-6 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
          <div className="col-lg-11 mx-auto bac">
            <div className="d-flex justify-content-center mb-4 mt-6">
              <h2 className="text-center fs-1 header-main">Sign Up </h2>
            </div>
            <div className="d-lg-flex gap-2">
                <button
                  // disabled={loading}
                  onClick={(e) => e.preventDefault()}
                  className="btn-custom2 mb-2 mt-4"
                >
                  Sign Up as Buyer
                </button>
                <button
                  // disabled={loading}
                  onClick={(e) => e.preventDefault()}
                  className="btn-custom2 mb-2 mt-4"
                >
                  Sign Up as Packers, Processors & Distributors
                </button>
            </div>
            <div className="d-lg-flex gap-2 mb-10">
                <button
                  // disabled={loading}
                  onClick={(e) => e.preventDefault()}
                  className="btn-custom2 mb-2 mt-4"
                >
                  Sign Up as Seller
                </button>
                <button
                  // disabled={loading}
                  onClick={(e) => {
                    e.preventDefault()
                    router.push('/register')
                  }}
                  className="btn-custom2 mb-2 mt-4"
                >
                  Sign Up as Logistics
                </button>
            </div>
          </div>
      </div>
    </div>
  );
}
