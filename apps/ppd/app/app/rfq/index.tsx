'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import InvitedRFQ from './invited-rfq';
import CancelledRFQ from './cancelled-rfq';
import AppliedRFQ from './applied-rfq';
import PostedRFQ from './posted-rfq';
import Filters from '../../../components/modal/rfq-filter';


const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState("0")
  // const selctedTabIndex = localStorage.getItem("rfqTabIndex") || "0";

  const [options, setOptions] = useState([
    {
      name: 'Open RFQ',
      status: false,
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
    window.localStorage.setItem("rfqTabIndex", index.toString())
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem("rfqTabIndex") || "0";
    console.log(getTabIndex, "getTabIndex");
    setSelctedTabIndex(getTabIndex)
  },[options])

  return (
    <div className="table-tabs rounded poContainer">
      <Tabs options={options} updateState={updateOptions} selectedTab={selctedTabIndex}/>
      <div className="mt-5">
        <h2 className="table-title ">List</h2>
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
        {(options[0]?.status || selctedTabIndex === "0") && (
          <>
            <OpenRFQ />
          </>
        )}
        {(options[1]?.status || selctedTabIndex === "1") && (
          <>
            <InvitedRFQ  />
          </>
        )}
        {(options[2]?.status  || selctedTabIndex === "2") && <CancelledRFQ />}
        {(options[3]?.status  || selctedTabIndex === "3") && <AppliedRFQ />}
        {(options[4]?.status  || selctedTabIndex === "4") && <PostedRFQ />}
        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
};

export default RFQ;
