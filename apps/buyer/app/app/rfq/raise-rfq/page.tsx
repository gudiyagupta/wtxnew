'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

// Static imports

const RaiseRFQ = (props: any) => {
  const router = useRouter();
  return (
    <div className="table-tabs rounded rf-det-container position-relative">
      <div className="d-flex justify-content-between detail-top-box2 ms-2">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Purchase Order</h5>
        </div>
      </div>
    </div>
  );
};

export default RaiseRFQ;
