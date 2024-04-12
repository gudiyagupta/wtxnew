'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import Filters from '../../../components/modal/po-request-filter';
import CancelPOFilters from '../../../components/modal/cancel-po-request-filter';
import PoRequests from './po-requests';
import AcceptedPO from './accepted-po';
import CancelPo from './cancel-po';
import CancelledPO from './cancelled-po';
import CompletedPO from './completed-po';


const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'PO Requests',
      status: true,
    },
    {
      name: 'Accepted POs',
      status: false,
    },
    {
      name: 'Cancel PO Request',
      status: false,
    },
    {
      name: 'Cancelled POs',
      status: false,
    },
    {
      name: 'Completed POs',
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
        <h2 className="table-title">List</h2>
        <TableHeader
          isCalendar={false}
          customFilter
          statusOptions={['Filter 1']}
          onFilter={() => {
            setOpen(!open);
          }}
          searchPlaceholder="Search"
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        {options[0]?.status && (
          <>
            <PoRequests />
          </>
        )}
        {options[1]?.status && (
          <>
            <AcceptedPO />
          </>
        )}
        {options[2]?.status && <CancelPo />}
        {options[3]?.status && <CancelledPO />}
        {options[4]?.status && <CompletedPO />}
        {((open && options[3].status) || (open && options[4].status)) ? <CancelPOFilters cancelledStatus={options[3]?.status ? true : false } onClose={() => setOpen(false)} /> : open && <Filters orderStatus={options[0]?.status ? false : true } onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
};

export default RFQ;
