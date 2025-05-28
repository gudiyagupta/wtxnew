/* eslint-disable @typescript-eslint/no-unused-expressions */
'use client';

import React, { useState, useEffect } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import Filters from '../../../components/modal/rfq-filter-open';
import InvitedRfq from './invited-rfq';
import RfqFilterInvited from '../../../components/modal/rfq-filter-invited';
import RfqFilterOngoing from '../../../components/modal/rfq-ongoing-filter';
import RfqFilterRejected from '../../../components/modal/rfq-filter-rejected';
import OnGoingRfq from './on-going-rfq';
import AcceptedRfq from './accepted-rfq';
import RfqFilterAccepted from '../../../components/modal/rfq-filter-accepted';
import TableHeader from '../../../components/table-header/TableHeader';
import RejectedRfq from './rejected-rfq';
import { trackMixpanelEvent } from 'apps/seller/utils';
import {
  TRACK_ACCEPTED_RFQ_FILTER,
  TRACK_ACCEPTED_RFQ_SEARCH,
  TRACK_INVITED_RFQ_FILTER,
  TRACK_INVITED_RFQ_SEARCH,
  TRACK_ONGOING_RFQ_FILTER,
  TRACK_ONGOING_RFQ_SEARCH,
  TRACK_OPEN_RFQ_FILTER,
  TRACK_OPEN_RFQ_SEARCH,
  TRACK_REJECTED_RFQ_FILTER,
  TRACK_REJECTED_RFQ_SEARCH,
} from 'apps/seller/constants';

const RFQDashboard = () => {
  const defaultFilter = {
    sortBy: 'LATEST_TO_OLDEST',
  };
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  // open rfq filter
  const [openfilter, setOpenFIlter] = useState(defaultFilter);
  const [selectOpenFIlter, setSelectOpenFIlter] = useState(defaultFilter);
  const [openCustomSelected, setOpenCustomSelected] = useState(false);
  // invited rfq filter
  const [invitedfilter, setInvitedFIlter] = useState(defaultFilter);
  const [selectInvitedFIlter, setSelectInvitedFIlter] = useState(defaultFilter);
  const [invitedCustomSelected, setInvitedCustomSelected] = useState(false);
  // ongoing rfq filter
  const [Ongoingfilter, setOngoingFIlter] = useState(defaultFilter);
  const [selectOngoingFIlter, setSelectOngoingFIlter] = useState(defaultFilter);
  const [OngoingCustomSelected, setOngoingCustomSelected] = useState(false);
  // accepted rfq filter
  const [Acceptedfilter, setAcceptedFIlter] = useState(defaultFilter);
  const [selectAcceptedFIlter, setSelectAcceptedFIlter] =
    useState(defaultFilter);
  const [AcceptedCustomSelected, setAcceptedCustomSelected] = useState(false);
  // rejected rfq filter
  const [Rejectedfilter, setRejectedFIlter] = useState({
    asc: false,
  });
  const [selectRejectedFIlter, setSelectRejectedFIlter] = useState({
    asc: false,
  });
  const [RejectedCustomSelected, setRejectedCustomSelected] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'Open RFQ',
      status: true,
      event: TRACK_OPEN_RFQ_FILTER
    },
    {
      name: 'Invited RFQ',
      status: false,
      event: TRACK_INVITED_RFQ_FILTER
    },
    {
      name: 'On-Going Discussion',
      status: false,
      event: TRACK_ONGOING_RFQ_FILTER
    },
    {
      name: 'Accepted',
      status: false,
      event: TRACK_ACCEPTED_RFQ_FILTER
    },
    {
      name: 'Rejected',
      status: false,
      event: TRACK_REJECTED_RFQ_FILTER
    },
  ]);

  // search states
  const [openSearchParam, setOpenSearchParam] = useState<string>('');
  const [invitedSearchParam, setInvitedSearchParam] = useState<string>('');
  const [OngoingsearchParam, setOngoingSearchParam] = useState<string>('');
  const [acceptedsearchParam, setAcceptedSearchParam] = useState<string>('');
  const [cancelsearchParam, setCancelSearchParam] = useState<string>('');

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) {
        setSelctedTabIndex(index.toString());
        return { ...opt, status: true };
      } else {
        return { ...opt, status: false };
      }
    });
    window.localStorage.setItem('rfqIndex', index.toString());
    setOptions(updatedStatus);
  };

  // handle track RFQ search event
  const handleTrackRFQSearch = (searchVal: string) => {
    if (selctedTabIndex === '0') {
      setOpenSearchParam(searchVal);
      trackMixpanelEvent(TRACK_OPEN_RFQ_SEARCH);
    } else if (selctedTabIndex === '1') {
      setInvitedSearchParam(searchVal);
      trackMixpanelEvent(TRACK_INVITED_RFQ_SEARCH);
    } else if (selctedTabIndex === '2') {
      setOngoingSearchParam(searchVal);
      trackMixpanelEvent(TRACK_ONGOING_RFQ_SEARCH);
    } else if (selctedTabIndex === '3') {
      setAcceptedSearchParam(searchVal);
      trackMixpanelEvent(TRACK_ACCEPTED_RFQ_SEARCH);
    } else {
      setCancelSearchParam(searchVal);
      trackMixpanelEvent(TRACK_REJECTED_RFQ_SEARCH);
    }
  };

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  // reset search param of unselected tabs
  useEffect(() => {
    // open RFQ
    if (selctedTabIndex === '0') {
      setInvitedSearchParam('');
      setOngoingSearchParam('');
      setAcceptedSearchParam('');
      setCancelSearchParam('');
    }
    // invited RFQ
    else if (selctedTabIndex === '1') {
      setOpenSearchParam('');
      setOngoingSearchParam('');
      setAcceptedSearchParam('');
      setCancelSearchParam('');
    }
    // ongoing RFQ
    else if (selctedTabIndex === '2') {
      setOpenSearchParam('');
      setInvitedSearchParam('');

      setAcceptedSearchParam('');
      setCancelSearchParam('');
    }
    // accepted RFQ
    else if (selctedTabIndex === '3') {
      setOpenSearchParam('');
      setInvitedSearchParam('');
      setOngoingSearchParam('');
      setCancelSearchParam('');
    }
    // rejected / canceled RFQ
    else {
      setOpenSearchParam('');
      setInvitedSearchParam('');
      setOngoingSearchParam('');
      setAcceptedSearchParam('');
    }
  }, [selctedTabIndex]);

  // handle track RFQ search event
  const handleTrackRFQFilterClick = () => {
    // Find the first item with status: true
    const activeOption = options.find(opt => opt?.status);

    // Trigger the Mixpanel event if match is found
    if (activeOption) {
      trackMixpanelEvent(activeOption?.event);
    }
  }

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
                    handleTrackRFQFilterClick()
                    setOpen(!open);
                  }}
                  searchPlaceholder="Search"
                  SearchValue={
                    selctedTabIndex === '0'
                      ? openSearchParam
                      : selctedTabIndex === '1'
                      ? invitedSearchParam
                      : selctedTabIndex === '2'
                      ? OngoingsearchParam
                      : selctedTabIndex === '3'
                      ? acceptedsearchParam
                      : cancelsearchParam
                  }
                  onChange={(e: any) => {
                    handleTrackRFQSearch(e?.target?.value);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {(options[0]?.status || selctedTabIndex === '0') && (
        <>
          <OpenRFQ openfilter={openfilter} openSearchParam={openSearchParam} />
        </>
      )}
      {(options[1]?.status || selctedTabIndex === '1') && (
        <>
          <InvitedRfq
            invitedfilterr={invitedfilter}
            currentSeller={currentSeller}
            invitedSearchParam={invitedSearchParam}
          />
        </>
      )}
      {(options[2]?.status || selctedTabIndex === '2') && (
        <OnGoingRfq
          Ongoingfilter={Ongoingfilter}
          currentSeller={currentSeller}
          OngoingsearchParam={OngoingsearchParam}
        />
      )}
      {(options[3]?.status || selctedTabIndex === '3') && (
        <AcceptedRfq
          Acceptedfilter={Acceptedfilter}
          currentSeller={currentSeller}
          acceptedsearchParam={acceptedsearchParam}
        />
      )}
      {(options[4]?.status || selctedTabIndex === '4') && (
        <RejectedRfq
          Rejectedfilter={Rejectedfilter}
          currentSeller={currentSeller}
          cancelsearchParam={cancelsearchParam}
        />
      )}
      {open && options[0]?.status ? (
        <Filters
          openCustomSelected={openCustomSelected}
          setOpenCustomSelected={setOpenCustomSelected}
          setOpenFIlter={setOpenFIlter}
          selectOpenFIlter={selectOpenFIlter}
          setSelectOpenFIlter={setSelectOpenFIlter}
          onClose={() => setOpen(false)}
        />
      ) : (open && options[1]?.status) || (open && options[2]?.status) ? (
        <>
          <RfqFilterInvited
            invitedCustomSelected={invitedCustomSelected}
            setInvitedCustomSelected={setInvitedCustomSelected}
            setInvitedFIlter={setInvitedFIlter}
            selectInvitedFIlter={selectInvitedFIlter}
            setSelectInvitedFIlter={setSelectInvitedFIlter}
            onClose={() => setOpen(false)}
          />
          {open && options[2]?.status && (
            <RfqFilterOngoing
              OngoingCustomSelected={OngoingCustomSelected}
              setOngoingCustomSelected={setOngoingCustomSelected}
              setOngoingFIlter={setOngoingFIlter}
              selectOngoingFIlter={selectOngoingFIlter}
              setSelectOngoingFIlter={setSelectOngoingFIlter}
              onClose={() => setOpen(false)}
            />
          )}
        </>
      ) : (open && options[3]?.status) || (open && options[4]?.status) ? (
        <>
          {open && options[3]?.status && (
            <RfqFilterAccepted
              AcceptedCustomSelected={AcceptedCustomSelected}
              setAcceptedCustomSelected={setAcceptedCustomSelected}
              setAcceptedFIlter={setAcceptedFIlter}
              selectAcceptedFIlter={selectAcceptedFIlter}
              setSelectAcceptedFIlter={setSelectAcceptedFIlter}
              onClose={() => setOpen(false)}
            />
          )}

          {open && options[4]?.status && (
            <RfqFilterRejected
              RejectedCustomSelected={RejectedCustomSelected}
              setRejectedCustomSelected={setRejectedCustomSelected}
              setRejectedFIlter={setRejectedFIlter}
              selectRejectedFIlter={selectRejectedFIlter}
              setSelectRejectedFIlter={setSelectRejectedFIlter}
              onClose={() => setOpen(false)}
            />
          )}
        </>
      ) : (
        ' '
      )}
    </div>
  );
};

export default RFQDashboard;
