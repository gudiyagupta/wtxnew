'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

const Master = () => {
  const router = useRouter();
  return (
    <div className="table-tabs rounded h-100vh">
      <div className="container pt-5">
        <div className="row">
          <div className="col-lg-15">
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-cogj9zc6d6.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">RFQ Setting</p>
          </div>
          <div className="col-lg-15">
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-3tpwnu7n09j.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title"> RFQ Setting</p>
          </div>
          <div className="col-lg-15">
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-cogj9zc6d6.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">PO Setting</p>
          </div>
          <div className="col-lg-15">
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-3tpwnu7n09j.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">Quotation Setting</p>
          </div>
          <div className="col-lg-15">
            <div
              className="master-container"
              onClick={() => router.push('/app/master/address-master')}
            >
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-z32ycdjaea.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">Address Master</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Master;
