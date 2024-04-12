'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import IncomingPayments from './incoming-payments';
import OutgoingPayments from './outgoing-payments';
import CompletedPayments from './completed-payments';
import Filters from '../../../components/modal/incoming-payment-filter';
import OutgoingFilters from '../../../components/modal/outgoing-payment-filter';


const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'Incoming Payments',
      status: true,
    },
    {
      name: 'Outgoing Payments',
      status: false,
    },
    {
      name: 'Completed Payments',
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
            <IncomingPayments />
          </>
        )}
        {options[1]?.status && (
          <>
            <OutgoingPayments />
          </>
        )}
        {options[2]?.status && <CompletedPayments />}
        {open ? options[0]?.status ? <Filters onClose={() => setOpen(false)} /> : <OutgoingFilters onClose={() => setOpen(false)} /> : ""}
      </div>
    </div>
  );
};

export default RFQ;
