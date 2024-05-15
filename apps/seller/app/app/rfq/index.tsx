'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';

import Filters from '../../../components/modal/rfq-filter-open';
import InvitedRfq from './invited-rfq';
import RfqFilterInvited from '../../../components/modal/rfq-filter-invited';
import OnGoingRfq from './on-going-rfq';
import AcceptedRfq from './accepted-rfq';
import RfqFilterAccepted from '../../../components/modal/rfq-filter-accepted';
import RejectedRfq from './rejected-rfq';

const RFQDashboard = () => {
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');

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
      name: 'On-Going Discussion',
      status: false,
    },
    {
      name: 'Accepted',
      status: false,
    },
    {
      name: 'Rejected/Cancelled',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) {
        setSelctedTabIndex(index.toString())
        return { ...opt, status: true };
      } else {
        return { ...opt, status: false };
      }
    });
    window.localStorage.setItem('rfqIndex', index.toString());
    setOptions(updatedStatus);
  };

  // useEffect(() => {
  //   if (window.localStorage.getItem('rfqIndex')) {
  //     const getTabIndex = window.localStorage.getItem('rfqIndex') || '0';
  //     updateOptions(parseInt(getTabIndex));
  //   }
  // }, []);

  return (
    <div className="table-tabs rounded poContainer ">
      <div className="row seller_container">
        <div className="col-12 col-md-12">
          <div className="seller_header_tabs">
            <div className="row">
              <div className="col-md-8">
                <Tabs
                  options={options}
                  updateState={updateOptions}
                  selectedTab={selctedTabIndex}
                />
              </div>
              <div className="col-4 seller_header mb-1">
                <TableHeader
                  isCalendar={false}
                  customFilter
                  statusOptions={['Filter 1']}
                  onFilter={() => {
                    setOpen(!open);
                  }}
                  searchPlaceholder="Search"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {(options[0]?.status || selctedTabIndex === '0') && (
        <>
          <OpenRFQ />
        </>
      )}
      {(options[1]?.status || selctedTabIndex === '1') && (
        <>
          <InvitedRfq />
        </>
      )}
      {(options[2]?.status || selctedTabIndex === '2') && <OnGoingRfq />}
      {(options[3]?.status || selctedTabIndex === '3') && <AcceptedRfq />}
      {(options[4]?.status || selctedTabIndex === '4') && <RejectedRfq />}
      {open && options[0]?.status ? (
        <Filters onClose={() => setOpen(false)} />
      ) : (open && options[1]?.status) || (open && options[2]?.status) ? (
        <RfqFilterInvited onClose={() => setOpen(false)} type={open && options[2]?.status ? "on-going" : ""} />
      ) : (open && options[3]?.status) || (open && options[4]?.status) ? (
        <RfqFilterAccepted
          onClose={() => setOpen(false)}
          type={
            options[3]?.status
              ? 'Accepted'
              : options[4]?.status
              ? 'Rejected'
              : ''
          }
        />
      ) : (
        ' '
      )}
    </div>
  );
};

export default RFQDashboard;
