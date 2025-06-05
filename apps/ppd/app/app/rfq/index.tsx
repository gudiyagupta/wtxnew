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
import { Spinner } from '@wtx/shared/ui';
import RFQAcceptedFilter from 'apps/ppd/components/modal/rfq-accepted-filter';
import CustomPagination from 'apps/ppd/components/pagination/customPagination';
import { elasticSearchRequest } from 'apps/ppd/utils/functions';
import { buildRFQQuery } from 'apps/ppd/utils';
// mixpanel events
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
// hooks
import { useDebounce } from 'apps/ppd/hooks/useDebounce';

const RFQ = () => {
  const PAGE_SIZE = 10;
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [open2, setOpen2] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [openSearch, setOpenSearch] = useState(null);
  const [onDiscussSearch, setOnDiscussSearch] = useState(null);
  const [acceptedSearch, setAcceptedSearch] = useState(null);
  const [rfqData, setRfqData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [page, setPage] = useState(0);
  // Debounced search values
  const debouncedOpenSearch = useDebounce(openSearch, 1000);
  const debouncedOnDiscussSearch = useDebounce(onDiscussSearch, 1000);
  const debouncedAcceptedSearch = useDebounce(acceptedSearch, 1000);

  const loginUserID =
    typeof window !== 'undefined' ? localStorage.getItem('userId') || '' : '';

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
  // Track the initial tab view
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

  // Get current tab's filter/search state
  const getCurrentTabFilter = () => {
    if (selctedTabIndex === '0') return formOpenRfqData;
    if (selctedTabIndex === '1') return formOnDiscussRfqData;
    if (selctedTabIndex === '2') return formAcceptedRfqData;
    return {
      sortBy: 'NEW_TO_OLD',
      deliveryDate: null,
      customFromDate: null,
      customToDate: null,
    };
  };
  const getCurrentTabSearch = () => {
    if (selctedTabIndex === '0') return debouncedOpenSearch;
    if (selctedTabIndex === '1') return debouncedOnDiscussSearch;
    if (selctedTabIndex === '2') return debouncedAcceptedSearch;
    return null;
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  const fetchRFQData = async () => {
    setLoading(true);
    setError(null);
    try {
      const query = buildRFQQuery({
        tab: selctedTabIndex,
        loginUserID,
        search: getCurrentTabSearch(),
        filter: getCurrentTabFilter(),
        from: page * PAGE_SIZE,
        size: PAGE_SIZE,
        sort: getCurrentTabFilter().sortBy === 'OLD_TO_NEW' ? 'asc' : 'desc',
      });
      const data = await elasticSearchRequest(query);
      setRfqData(data);
    } catch (err) {
      setError(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (loginUserID) fetchRFQData();
    // eslint-disable-next-line
  }, [
    selctedTabIndex,
    loginUserID,
    debouncedOpenSearch,
    debouncedOnDiscussSearch,
    debouncedAcceptedSearch,
    formOpenRfqData,
    formOnDiscussRfqData,
    formAcceptedRfqData,
    page,
  ]);

  const total = rfqData?.hits?.total?.value || 0;

  // Handler for pagination component
  const handlePageChange = (selected: number) => {
    setPage(selected);
  };

  return (
    <>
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
            customFilter={selctedTabIndex !== '3'}
            statusOptions={['Filter 1']}
            onFilter={() => setOpen(!open)}
            onFilter2={() => setOpen1(!open1)}
            onFilter3={() => setOpen2(!open2)}
            selctedTabIndex={selctedTabIndex}
            searchPlaceholder={selctedTabIndex === '3' ? '' : 'Search'}
            setOnDiscussSearch={setOnDiscussSearch}
            setOpenSearch={setOpenSearch}
            setAcceptedSearch={setAcceptedSearch}
            openTrack={() => {
              trackMixpanelEvent(PPD_RFQ_OPEN_SEARCH);
            }}
            ongoingTrack={() => {
              trackMixpanelEvent(PPD_RFQ_ONGOING_SEARCH);
            }}
            acceptedTrack={() => {
              trackMixpanelEvent(PPD_RFQ_ACCEPTED_SEARCH);
            }}
          />
          {(options[0]?.status || selctedTabIndex === '0') && (
            <Spinner show={loading}>
              <OpenRFQ
                data={rfqData}
                error={error}
                selctedTabIndex={selctedTabIndex}
              />
            </Spinner>
          )}
          {(options[1]?.status || selctedTabIndex === '1') && (
            <Spinner show={loading}>
              <InvitedRFQ
                data={rfqData}
                error={error}
                selctedTabIndex={selctedTabIndex}
              />
            </Spinner>
          )}
          {(options[2]?.status || selctedTabIndex === '2') && (
            <Spinner show={loading}>
              <AppliedRFQ
                data={rfqData}
                error={error}
                selctedTabIndex={selctedTabIndex}
              />
            </Spinner>
          )}
          {(options[3]?.status || selctedTabIndex === '3') && (
            <Spinner show={loading}>
              <CancelledRFQ
                data={rfqData}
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
      {/* Pagination */}
      <CustomPagination
        totalItems={total}
        currentPage={page}
        pageSize={PAGE_SIZE}
        onPageChange={handlePageChange}
      />
    </>
  );
};

export default RFQ;
