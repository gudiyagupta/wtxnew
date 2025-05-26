'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import InvitedRFQ from './invited-rfq';
import CancelledRFQ from './cancelled-rfq';
import AppliedRFQ from './applied-rfq';
import Filters from '../../../components/modal/rfq-filter';
import RFQDiscussionFilter from '../../../components/modal/rfq-discussion-filter';
import { GET_RFQ_LIST } from '../../../graphql/queries/index';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import RFQAcceptedFilter from 'apps/ppd/components/modal/rfq-accepted-filter';
import {
  PPD_RFQ_ACCEPTED_SEARCH,
  PPD_RFQ_ACCEPTED_VIEW,
  PPD_RFQ_ONGOING_SEARCH,
  PPD_RFQ_ONGOINING_VIEW,
  PPD_RFQ_OPEN_SEARCH,
  PPD_RFQ_OPEN_VIEW,
  PPD_RFQ_REJECTED_VIEW,
} from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';

const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [open2, setOpen2] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [openSearch, setOpenSearch] = useState(null);
  const [onDiscussSearch, setOnDiscussSearch] = useState(null);
  const [acceptedSearch, setAcceptedSearch] = useState(null);

  const [formOpenRfqData, setFormOpenRfqData] = useState({
    sortBy: 'NEW_TO_OLD',
    deliveryDate: null,
    customFromDate: null,
    customToDate: null,
  });

  const [formOnDiscussRfqData, setFormOnDiscussRfqData] = useState({
    sortBy: 'NEW_TO_OLD',
    deliveryDate: null,
    customFromDate: null,
    customToDate: null,
  });

  const [formAcceptedRfqData, setFormAcceptedRfqData] = useState({
    sortBy: 'NEW_TO_OLD',
    deliveryDate: null,
    customFromDate: null,
    customToDate: null,
  });

  const [options, setOptions] = useState([
    {
      name: 'Open (Received)',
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
      name: 'Rejected',
      status: false,
    },
  ]);
  const trackTabView = (index: number, updatedStatus: any) => {
    const eventNames = [
      PPD_RFQ_OPEN_VIEW,
      PPD_RFQ_ONGOINING_VIEW,
      PPD_RFQ_ACCEPTED_VIEW,
      PPD_RFQ_REJECTED_VIEW,
    ];

    const eventName = eventNames[index];

    if (eventName) {
      trackMixpanelEvent(eventName, {
        Tab: updatedStatus,
      });
    }
  };
  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('rfqTabIndex', index.toString());
    setOptions(updatedStatus);
    trackTabView(index, updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  const variables =
    selctedTabIndex === '0'
      ? {
          status: 'open',
          search: openSearch,
          filter: {
            deliveryDate: formOpenRfqData.deliveryDate,
            customDeliveryDate: {
              from: formOpenRfqData.customFromDate,
              to: formOpenRfqData.customToDate,
            },
          },
          sort: formOpenRfqData.sortBy ? formOpenRfqData.sortBy : 'NEW_TO_OLD',
        }
      : selctedTabIndex === '1'
      ? {
          status: 'Ongoing',
          search: onDiscussSearch,
          filter: {
            deliveryDate: formOnDiscussRfqData.deliveryDate,
            customDeliveryDate: {
              from: formOnDiscussRfqData.customFromDate,
              to: formOnDiscussRfqData.customToDate,
            },
          },
          sort: formOnDiscussRfqData.sortBy || 'NEW_TO_OLD',
        }
      : selctedTabIndex === '2'
      ? {
          status: 'Accepted',
          search: acceptedSearch,
          filter: {
            deliveryDate: formOnDiscussRfqData.deliveryDate,
            customDeliveryDate: {
              from: formOnDiscussRfqData.customFromDate,
              to: formOnDiscussRfqData.customToDate,
            },
          },
          sort: formOnDiscussRfqData.sortBy || 'NEW_TO_OLD',
        }
      : selctedTabIndex === '3'
      ? {
          status: 'Rejected',
          search: acceptedSearch,
          filter: {
            deliveryDate: formOpenRfqData.deliveryDate,
            customDeliveryDate: {
              from: formOpenRfqData.customFromDate,
              to: formOpenRfqData.customToDate,
            },
          },
          sort: formOpenRfqData.sortBy || 'NEW_TO_OLD',
        }
      : {};

  const { data, loading, error } = useQuery(GET_RFQ_LIST, {
    variables,
    skip: selctedTabIndex === '4',
    errorPolicy: 'all',
    fetchPolicy: 'network-only',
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
          onFilter3={() => {
            setOpen2(!open2);
          }}
          selctedTabIndex={selctedTabIndex}
          searchPlaceholder="Search"
          setOnDiscussSearch={setOnDiscussSearch}
          setOpenSearch={setOpenSearch}
          setAcceptedSearch={setAcceptedSearch}
          openTrack={()=>{
            trackMixpanelEvent(PPD_RFQ_OPEN_SEARCH)
          }}
            ongoingTrack={()=>{
            trackMixpanelEvent(PPD_RFQ_ONGOING_SEARCH)
          }}
            acceptedTrack={()=>{
            trackMixpanelEvent(PPD_RFQ_ACCEPTED_SEARCH)
          }}
        />
        {(options[0]?.status || selctedTabIndex === '0') && (
          <Spinner show={loading}>
            <OpenRFQ
              data={data}
              error={error}
              selctedTabIndex={selctedTabIndex}
            />
          </Spinner>
        )}
        {(options[1]?.status || selctedTabIndex === '1') && (
          <Spinner show={loading}>
            <InvitedRFQ
              data={data}
              error={error}
              selctedTabIndex={selctedTabIndex}
            />
          </Spinner>
        )}
        {(options[2]?.status || selctedTabIndex === '2') && (
          <Spinner show={loading}>
            <AppliedRFQ
              data={data}
              error={error}
              selctedTabIndex={selctedTabIndex}
            />
          </Spinner>
        )}
        {(options[3]?.status || selctedTabIndex === '3') && (
          <Spinner show={loading}>
            <CancelledRFQ
              data={data}
              error={error}
              selctedTabIndex={selctedTabIndex}
            />
          </Spinner>
        )}

        {open && (
          <Filters
            onClose={() => setOpen(false)}
            setOpenFormData={setFormOpenRfqData}
            openFormData={formOpenRfqData}
          />
        )}
        {open1 && (
          <RFQDiscussionFilter
            onClose={() => setOpen1(false)}
            setOnDiscussFormData={setFormOnDiscussRfqData}
            onDiscussFormData={formOnDiscussRfqData}
          />
        )}
        {open2 && (
          <RFQAcceptedFilter
            onClose={() => setOpen2(false)}
            setAcceptedFormData={setFormAcceptedRfqData}
            acceptedFormData={formAcceptedRfqData}
          />
        )}
      </div>
    </div>
  );
};

export default RFQ;
