/* eslint-disable react/no-unescaped-entities */
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LOGISTICS_URL, BUYER_URL, PPD_URL } from '../../../constants/env';
import { clearUserData } from 'apps/seller/utils/functions';

export default function RegisterControl() {
  const router = useRouter();
  const [selected, setSelected] = useState('');

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (validateAuth()) {
      router.push('/app/dashboard');
    }
    clearUserData()
  }, []);

  // console.log("aaa", process.env.NEXT_PUBLIC_BASE_URL_SELLER);

  const navigateToRegister = () => {
    switch (selected) {
      case 'Buyer':
        window.location.href = BUYER_URL || '';
        break;
      case 'Seller':
        router.push('/register');
        break;
      case 'PPD':
        window.location.href = PPD_URL || '';
        break;
      // case 'Log':
      //   window.location.href = LOGISTICS_URL || ""
      //   break;
      default:
        break;
    }
  };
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
            {/* Buyer */}
            <div
              className={`reg-container ${
                selected === 'Buyer' && 'reg-selected'
              }`}
              onClick={() => {
                setSelected('Buyer');
              }}
            >
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-0h5d1aa3zl2m.png"
                width="500"
                alt=""
                className="img-reg"
              />
              <p className="reg-title">Buyer</p>
            </div>
            {/* Seller */}
            <div
              className={`reg-container ${
                selected === 'Seller' && 'reg-selected'
              }`}
              onClick={() => {
                setSelected('Seller');
              }}
            >
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-zbewh2yk9zd.png"
                width="500"
                alt=""
                className="img-reg"
              />
              <p className="reg-title">Seller</p>
            </div>
            {/* ppd */}
            <div
              className={`reg-container ${
                selected === 'PPD' && 'reg-selected'
              }`}
              onClick={() => {
                setSelected('PPD');
              }}
            >
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-bsmq4yxhfbr.png"
                width="500"
                alt=""
                className="img-reg"
              />
              <p className="reg-title">
                Packers, Processors & Distributors
              </p>
            </div>
          </div>
          <div className="d-flex justify-content-center gap-2 mb-5"></div>
          {/* <div className={`reg-container ${selected === "Log" && 'reg-selected'}`} onClick={() => {
                  setSelected("Log")
                }}>
                  <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-7v5jf0t8o2g.png" width="500" alt="" className="img-reg" />
                  <p className='reg-title'>Logistics</p>
                </div> */}
          <div className="d-flex justify-content-center align-items-center mb-10">
            <button
              disabled={selected.length === 0}
              onClick={(e) => {
                e.preventDefault();
                navigateToRegister();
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
