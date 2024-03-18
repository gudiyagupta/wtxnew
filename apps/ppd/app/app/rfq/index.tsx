'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import InvitedRFQ from './invited-rfq';
import CancelledRFQ from './cancelled-rfq';
import AppliedRFQ from './applied-rfq';
import PostedRFQ from './posted-rfq';

const RFQ = () => {
  const [options, setOptions] = useState([
    {
      name: 'Open RFQ',
      status: true,
    },
    {
      name: 'Invited RFQ',
      status: false,
    },
    {
      name: 'Cancelled RFQ',
      status: false,
    },
    {
      name: 'Applied RFQ',
      status: false,
    },
    {
      name: 'Posted RFQ',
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
    <div className="table-tabs rounded">
      <Tabs options={options} updateState={updateOptions} />
      <div className="mt-5">
        <h2 className="table-title">List</h2>
        <TableHeader
          isCalendar={false}
          dropdown
          statusOptions={['Filter 1']}
          searchPlaceholder="Search"
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        {options[0]?.status && (
          <>
            <OpenRFQ />
          </>
        )}
        {options[1]?.status && (
          <>
            <InvitedRFQ />
          </>
        )}
        {options[2]?.status && <CancelledRFQ />}
        {options[3]?.status && <AppliedRFQ />}
        {options[4]?.status && <PostedRFQ />}
      </div>
    </div>
  );
};

export default RFQ;
