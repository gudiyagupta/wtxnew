'use client';

import React, { useState, useEffect } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import Filters from '../../../components/modal/rfq-filter-open';
import InvitedRfq from './invited-rfq';
import RfqFilterInvited from '../../../components/modal/rfq-filter-invited';
import OnGoingRfq from './on-going-rfq';
import AcceptedRfq from './accepted-rfq';
import RfqFilterAccepted from '../../../components/modal/rfq-filter-accepted';
import TableHeader from '../../../components/table-header/TableHeader';
import RejectedRfq from './rejected-rfq';

const RFQDashboard = () => {
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [currentSeller, setcurrentSeller] = useState<any>(null);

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

  const [formOpenRfqData, setFormOpenRfqData] = useState({
    sortBy: '',
    rfqPostedDate: '',
    startDate: '',
    endDate: '',
  });

  const [formInvitedRfqData, setFormInvitedRfqData] = useState({
    sortBy: '',
    rfqPostedDate: '',
    startDate: '',
    endDate: '',
  });

  const [formOngoingRfqData, setFormOngoingRfqData] = useState({
    sortBy: '',
    rfqPostedDate: '',
    startDate: '',
    endDate: '',
  });

  const [formAcceptedRfqData, setFormAcceptedRfqData] = useState({
    sortBy: '',
    rfqPostedDate: '',
    startDate: '',
    endDate: '',
  });

  const [formRejectedRfqData, setFormRejectedRfqData] = useState({
    sortBy: '',
    rfqPostedDate: '',
    startDate: '',
    endDate: '',
  });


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

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    console.log("condole1")
    if (getToken) {
      console.log("2")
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
          <OpenRFQ  formData={formOpenRfqData}  />
        </>
      )}
      {(options[1]?.status || selctedTabIndex === '1') && (
        <>
          <InvitedRfq formData={formInvitedRfqData} currentSeller={currentSeller} />
        </>
      )}
      {(options[2]?.status || selctedTabIndex === '2') && <OnGoingRfq  formData={formOngoingRfqData} currentSeller={currentSeller}  />}
      {(options[3]?.status || selctedTabIndex === '3') && <AcceptedRfq formData={formAcceptedRfqData} currentSeller={currentSeller}  />}
      {(options[4]?.status || selctedTabIndex === '4') && <RejectedRfq formData={formRejectedRfqData} currentSeller={currentSeller}  />}
      {open && options[0]?.status ? (
        <Filters onClose={() => setOpen(false)}  setFormData={setFormOpenRfqData} formData={formOpenRfqData}/>
      ) : (open && options[1]?.status) || (open && options[2]?.status) ? (
        <RfqFilterInvited onClose={() => setOpen(false)} type={open && options[2]?.status ? "on-going" : ""}
         setFormData={open && options[2]?.status ? setFormOngoingRfqData : setFormInvitedRfqData} 
         formData={open && options[2]?.status ? formOngoingRfqData : formInvitedRfqData} />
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
          setFormData={open && options[3]?.status ? setFormAcceptedRfqData : setFormRejectedRfqData}
          formData={open && options[3]?.status ? formAcceptedRfqData : formRejectedRfqData}
        />
      ) : (
        ' '
      )}
    </div>
  );
};

export default RFQDashboard;
