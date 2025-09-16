'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import Filters from '../../../components/modal/reviews-filters';
import SellerReviews from './seller-reviews';
import CarrierReviews from './carrier-reviews';

const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'Review by Seller',
      status: true,
    },
    {
      name: 'Review by Carriers',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };
  return (
    <div className="table-tabs rounded poContainer">
      <Tabs options={options} updateState={updateOptions} />
      <div className="mt-5">
        <h2 className="table-title">Reviews</h2>
        <div style={{ marginRight: '-10px' }}>
          <TableHeader
            isCalendar={false}
            customFilter
            statusOptions={['Filter 1']}
            onFilter={() => {
              setOpen(!open);
            }}
            // onChange={(e: any) => {
            //   setSearchParam(e.target.value);
            // }}
            // handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
        </div>
        {options[0]?.status && (
          <>
            <SellerReviews />
          </>
        )}
        {options[1]?.status && (
          <>
            <CarrierReviews />
          </>
        )}
      </div>
      {open && <Filters onClose={() => setOpen(false)} />}
    </div>
  );
};

export default RFQ;
