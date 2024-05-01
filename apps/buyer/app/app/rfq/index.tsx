'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

// Static imports
import Tabs from '../../../components/custom-tab/index';
import Filters from '../../../components/modal/rfq-filter';
import CancelFilters from '../../../components/modal/rfq-cancelled';
import AcceptedFilters from '../../../components/modal/rfq-accepted-filter';
import RaisedRFQ from './raised';
import OngoingRFQ from './ongoing';
import AcceptedActionNeeded from './accepted-action-needed';
import CancelledRFQ from './cancelled';
import AcceptedPPD from './accepted-ppd';

const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [selectedAcceptedTab, setSelectedAcceptedTab] = useState('0');

  const [options, setOptions] = useState([
    {
      name: 'Raised',
      status: false,
    },
    {
      name: 'On Going Discussion',
      status: false,
    },
    {
      name: 'Accepted',
      status: false,
    },
    {
      name: 'Cancelled/Rejected',
      status: false,
    },
  ]);

  const updateAcceptedStatus = (value: number) => {
    window.localStorage.setItem('acceptedTabIndex', value.toString());
    setSelectedAcceptedTab(value.toString());
  };

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('rfqTabIndex', index.toString());
    setOptions(updatedStatus);
    setOpen(false);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqTabIndex') || '0';
    const acceptedIndex =
      window.localStorage.getItem('acceptedTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
    setSelectedAcceptedTab(acceptedIndex);
  }, [options, selectedAcceptedTab]);

  return (
    <div className="table-tabs rounded poContainer custom-tab-container">
      <Tabs
        options={options}
        updateState={updateOptions}
        selectedTab={selctedTabIndex}
      />
      <div className="mt-1">
        {!(
          (options[2]?.status || selctedTabIndex === '2') &&
          selectedAcceptedTab === '0'
        ) && (
          <div className="d-flex flex-column flex-sm-row justify-content-end w-100 align-items-center">
            <div className="w-75">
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
            </div>
            {(options[0]?.status ||
              selctedTabIndex === '0' ||
              options[1]?.status ||
              selctedTabIndex === '1') && (
              <button className="btn-filled width-140px ms-1">
                Raise Open RFQ
              </button>
            )}
          </div>
        )}
        {(options[0]?.status || selctedTabIndex === '0') && (
          <>
            <RaisedRFQ />
          </>
        )}
        {(options[1]?.status || selctedTabIndex === '1') && (
          <>
            <OngoingRFQ />
          </>
        )}
        {(options[2]?.status || selctedTabIndex === '2') && (
          <>
            <div
              className={`${selectedAcceptedTab === '0' ? 'mt-5' : ''} mb-5`}
            >
              <button
                onClick={() => {
                  updateAcceptedStatus(0);
                }}
                className={`${
                  selectedAcceptedTab === '0' ? 'btn-filled' : 'btn-grey'
                }`}
              >
                Action Needed
              </button>
              <button
                onClick={() => {
                  updateAcceptedStatus(1);
                }}
                className={`${
                  selectedAcceptedTab === '1' ? 'btn-filled' : 'btn-grey'
                } ms-2`}
              >
                PPD
              </button>
              <button
                onClick={() => {
                  updateAcceptedStatus(2);
                }}
                className={`${
                  selectedAcceptedTab === '2' ? 'btn-filled' : 'btn-grey'
                } ms-2`}
              >
                Logistics
              </button>
            </div>
            <div>
              {selectedAcceptedTab === '0' && <AcceptedActionNeeded />}
              {selectedAcceptedTab === '1' && <AcceptedPPD />}
            </div>
          </>
        )}
        {(options[3]?.status || selctedTabIndex === '3') && <CancelledRFQ />}
        {/* {(options[4]?.status  || selctedTabIndex === "4") && <PostedRFQ />} */}
        {open && (options[3]?.status || selctedTabIndex === '3') ? (
          <CancelFilters onClose={() => setOpen(false)} />
        ) : open && (options[2]?.status || selctedTabIndex === '2') ? (
          <AcceptedFilters onClose={() => setOpen(false)} />
        ) : open && (options[1]?.status || selctedTabIndex === '1') ? (
          <Filters onClose={() => setOpen(false)} />
        ) : (
          <></>
        )}
      </div>
    </div>
  );
};

export default RFQ;
