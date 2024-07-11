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

const RFQDashboard = () => {
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [openfilter, setOpenFIlter] = useState({});
  const [selectOpenFIlter, setSelectOpenFIlter] = useState({});
  const [openCustomSelected, setOpenCustomSelected] = useState(false);
  const [invitedfilter, setInvitedFIlter] = useState({});
  const [selectInvitedFIlter, setSelectInvitedFIlter] = useState({});
  const [invitedCustomSelected, setInvitedCustomSelected] = useState(false);
  const [Ongoingfilter, setOngoingFIlter] = useState({});
  const [selectOngoingFIlter, setSelectOngoingFIlter] = useState({});
  const [OngoingCustomSelected, setOngoingCustomSelected] = useState(false);
  const [Acceptedfilter, setAcceptedFIlter] = useState({});
  const [selectAcceptedFIlter, setSelectAcceptedFIlter] = useState({});
  const [AcceptedCustomSelected, setAcceptedCustomSelected] = useState(false);
  const [Rejectedfilter, setRejectedFIlter] = useState({
    asc: true,
  });
  const [selectRejectedFIlter, setSelectRejectedFIlter] = useState({
    asc: true,
  });
  const [RejectedCustomSelected, setRejectedCustomSelected] = useState(false);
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
        setSelctedTabIndex(index.toString());
        return { ...opt, status: true };
      } else {
        return { ...opt, status: false };
      }
    });
    window.localStorage.setItem('rfqIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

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
          <OpenRFQ openfilter={openfilter} />
        </>
      )}
      {(options[1]?.status || selctedTabIndex === '1') && (
        <>
          <InvitedRfq
            invitedfilterr={invitedfilter}
            currentSeller={currentSeller}
          />
        </>
      )}
      {(options[2]?.status || selctedTabIndex === '2') && (
        <OnGoingRfq
          Ongoingfilter={Ongoingfilter}
          currentSeller={currentSeller}
        />
      )}
      {(options[3]?.status || selctedTabIndex === '3') && (
        <AcceptedRfq
          Acceptedfilter={Acceptedfilter}
          currentSeller={currentSeller}
        />
      )}
      {(options[4]?.status || selctedTabIndex === '4') && (
        <RejectedRfq
          Rejectedfilter={Rejectedfilter}
          currentSeller={currentSeller}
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
