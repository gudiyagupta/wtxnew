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
        className="row bg-white col-12 col-md-6 col-xl-8 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
          <div className="col-lg-11 mx-auto bac">
            <div className="d-flex justify-content-center mb-4 mt-6">
              <h2 className="text-center fs-1 header-main">Sign Up </h2>
            </div>
            <div className="d-flex justify-content-center gap-2 mb-2">
                <div className='reg-container'>
                  <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-0h5d1aa3zl2m.png" width="500" alt="" className="img-reg" />
                  <p className='reg-title'>Buyer</p>
                </div>
                <div className='reg-container'>
                  <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-zbewh2yk9zd.png" width="500" alt="" className="img-reg" />
                  <p className='reg-title'>Seller</p>
                </div>
            </div>
            <div className="d-flex justify-content-center gap-2 mb-5">
            <div className='reg-container'>
                  <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-bsmq4yxhfbr.png" width="500" alt="" className="img-reg" />
                  <p className='reg-title'>Packers, Processors & Distributors Signup</p>
                </div>
                <div className='reg-container'>
                  <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-7v5jf0t8o2g.png" width="500" alt="" className="img-reg" />
                  <p className='reg-title'>Logistics</p>
                </div>
            </div>
            <div className='d-flex justify-content-center align-items-center mb-10'>
              <button
                    // disabled={loading}
                    onClick={(e) => {
                      e.preventDefault()
                      router.push('/register')
                    }}
                    className="btn-custom2 mb-2 mt-4"
                  >
                  Register
                </button>
            </div>
          </div>
      </div>
    </div>
  );
}
