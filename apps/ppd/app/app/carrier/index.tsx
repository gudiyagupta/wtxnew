'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

const Carrier = () => {
  const router = useRouter();

  const data = [
    {
      carrier: 'Carrier Name 1',
      price: '$500',
      id: 1
    },
    {
      carrier: 'Carrier Name 1',
      price: '$500',
      id: 2
    },
    {
      carrier: 'Carrier Name 1',
      price: '$500',
      id: 3
    },
    {
      carrier: 'Carrier Name 1',
      price: '$500',
      id: 4
    },
  ];

  const handleNavigate = (id: string) => {
    router.push(`/app/verify-details/${id}`)
  }

  return (
    <div className="container">
      <div className="table-tabs rounded rf-det-container">
        <div className="d-flex justify-content-between align-items-center mb-5">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{
                fontSize: '25px',
                marginRight: '10px',
                color: '#010101',
              }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Go Back</h5>
          </div>
          <h5 className="text-center flex-grow-1 mb-0">Select Carrier</h5>
        </div>

        {/* Carrier Divs */}
        {data.map((item: any, index: number) => (
          <div className="border p-5 w-md-75 w-sm-100 mx-auto mb-2 mt-4 carrier-div" onClick={() => handleNavigate(item?.id)}>
            <div key={index} className="d-flex justify-content-between ">
              <div>{item.carrier}</div>
              <div>Estimated Price: {item.price}</div>
            </div>
          </div>
        ))}
        {/* Carrier Divs */}
      </div>
    </div>
  );
};

export default Carrier;
