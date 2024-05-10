'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import InvitedRFQ from './invited-rfq';
import CancelledRFQ from './cancelled-rfq';
import AppliedRFQ from './applied-rfq';
// import PostedRFQ from './posted-rfq';
import Filters from '../../../components/modal/rfq-filter';
import RFQDiscussionFilter from 'apps/ppd/components/modal/rfq-discussion-filter';
import { GET_RFQ_LIST } from '../../../graphql/queries/index';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';

const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  // const selctedTabIndex = localStorage.getItem("rfqTabIndex") || "0";

  const [options, setOptions] = useState([
    {
      name: 'Open (Received)',
      status: false,
    },
    {
      name: 'On Going Discussion',
      status: false,
    },
    // {
    //   name: 'Cancelled RFQ',
    //   status: false,
    // },
    {
      // name: 'Applied RFQ',
      name: 'Accepted',
      status: false,
    },
    {
      name: 'Cancelled/ rejected',
      status: false,
    },
    // {
    //   name: 'Posted RFQ',
    //   status: false,
    // },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('rfqTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  const variables =
    selctedTabIndex === '0'
      ? { status: 'open' }
      : selctedTabIndex === '1'
      ? { status: 'Ongoing' }
      : selctedTabIndex === '2'
      ? { status: 'Accepted' }
      : selctedTabIndex === '3'
      ? { status: 'Rejected' }
      : {};

  const { data, loading, error } = useQuery(GET_RFQ_LIST, {
    variables,
  });

  return (
    <div className="table-tabs rounded poContainer">
      <Tabs
        options={options}
        updateState={updateOptions}
        selectedTab={selctedTabIndex}
      />

      <div className="mt-5">
        <h2 className="table-title ">List</h2>
        <TableHeader
          isCalendar={false}
          customFilter
          statusOptions={['Filter 1']}
          onFilter={() => {
            setOpen(!open);
          }}
          onFilter2={() => {
            setOpen1(!open1);
          }}
          selctedTabIndex={selctedTabIndex}
          searchPlaceholder="Search"
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        {(options[0]?.status || selctedTabIndex === '0') && (
          <Spinner show={loading ? true : false}>
            <OpenRFQ data={data} error={error}/>
          </Spinner>
        )}
        {(options[1]?.status || selctedTabIndex === '1') && (
          <Spinner show={loading ? true : false}>
            <InvitedRFQ data={data} />
          </Spinner>
        )}
        {(options[2]?.status || selctedTabIndex === '2') && (
          <Spinner show={loading ? true : false}>
            <AppliedRFQ data={data} />
          </Spinner>
        )}
        {(options[3]?.status || selctedTabIndex === '3') && (
          <Spinner show={loading ? true : false}>
            <CancelledRFQ data={data} />
          </Spinner>
        )}
        {/* {(options[4]?.status  || selctedTabIndex === "4") && <PostedRFQ />} */}
        {open && <Filters onClose={() => setOpen(false)} />}
        {open1 && <RFQDiscussionFilter onClose={() => setOpen1(false)} />}
      </div>
    </div>
  );
};

export default RFQ;
