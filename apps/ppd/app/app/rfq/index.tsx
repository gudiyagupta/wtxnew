'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import InvitedRFQ from './invited-rfq';
import CancelledRFQ from './cancelled-rfq';
import AppliedRFQ from './applied-rfq';
import Filters from '../../../components/modal/rfq-filter';
import { Spinner } from '@wtx/shared/ui';
import CustomPagination from 'apps/ppd/components/pagination/customPagination';
import { elasticSearchRequest } from 'apps/ppd/utils/functions';
import { buildRFQQuery, getDateRangeFromDeliveryDate } from 'apps/ppd/utils';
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
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

type TabIndex = '0' | '1' | '2' | '3';
type FilterData = {
  sortBy: string;
  customFromDate: string | null;
  deliveryDate?: string | null;
  customToDate: string | null;
};

const RFQ = () => {
  const PAGE_SIZE = 5;
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [openSearch, setOpenSearch] = useState(null);
  const [onDiscussSearch, setOnDiscussSearch] = useState(null);
  const [acceptedSearch, setAcceptedSearch] = useState(null);
  const [rejectedSearch, setRejectedSearch] = useState(null);
  const [rfqData, setRfqData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(0);
  // Debounced search values
  const debouncedOpenSearch = useDebounce(openSearch, 1000);
  const debouncedOnDiscussSearch = useDebounce(onDiscussSearch, 1000);
  const debouncedAcceptedSearch = useDebounce(acceptedSearch, 1000);
  const debouncedRejectedSearch = useDebounce(rejectedSearch, 1000);

  const defaultFilter: FilterData = {
    sortBy: 'NEW_TO_OLD',
    customFromDate: null,
    customToDate: null,
  };
  const loginUserID =
    typeof window !== 'undefined' ? Cookies.get('userId') || '' : '';

  const [filterDataByTab, setFilterDataByTab] = useState<
    Record<TabIndex, FilterData>
  >({
    '0': { ...defaultFilter },
    '1': { ...defaultFilter },
    '2': { ...defaultFilter },
    '3': { ...defaultFilter },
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

  const handleFilterApply = (values: any) => {
    const { deliveryDate, customFromDate, customToDate, sortBy } = values;
    if (deliveryDate === 'CUSTOM') {
      setFilterDataByTab((prev) => ({
        ...prev,
        [selctedTabIndex]: {
          sortBy,
          customFromDate,
          customToDate,
          deliveryDate: 'CUSTOM',
        },
      }));
    } else {
      setFilterDataByTab((prev) => ({
        ...prev,
        [selctedTabIndex]: {
          sortBy,
          customFromDate: null,
          customToDate: null,
          deliveryDate,
        },
      }));
    }
    setOpen(false);
  };

  // Get current tab's filter/search state
  const getCurrentTabFilter = () =>
    filterDataByTab[selctedTabIndex as TabIndex] || defaultFilter;

  const getCurrentTabSearch = () => {
    if (selctedTabIndex === '0') return debouncedOpenSearch;
    if (selctedTabIndex === '1') return debouncedOnDiscussSearch;
    if (selctedTabIndex === '2') return debouncedAcceptedSearch;
    if (selctedTabIndex === '3') return debouncedRejectedSearch;
    return null;
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  const fetchRFQData = async () => {
    setLoading(true);
    try {
      const query = buildRFQQuery({
        tab: selctedTabIndex,
        loginUserID,
        search: getCurrentTabSearch(),
        filter: getCurrentTabFilter(),
        from: page * PAGE_SIZE,
        size: PAGE_SIZE,
        sort: getCurrentTabFilter()?.sortBy === 'OLD_TO_NEW' ? 'asc' : 'desc',
      });
      const data = await elasticSearchRequest(query);
      setRfqData(data);
    } catch (err: any) {
      toast.error(
        err?.message || 'Something went wrong while fetching RFQ data'
      );
    }
    setLoading(false);
  };

  // Extract the current tab filter for useEffect dependency
  const currentTabFilter = filterDataByTab[selctedTabIndex as TabIndex];

  useEffect(() => {
    if (loginUserID) fetchRFQData();
    // eslint-disable-next-line
  }, [
    selctedTabIndex,
    loginUserID,
    debouncedOpenSearch,
    debouncedOnDiscussSearch,
    debouncedAcceptedSearch,
    debouncedRejectedSearch,
    currentTabFilter,
    page,
  ]);

  useEffect(() => {
    if (page !== 0) {
      setPage(0);
    }
  }, [
    debouncedOpenSearch,
    debouncedOnDiscussSearch,
    debouncedAcceptedSearch,
    debouncedRejectedSearch,
    currentTabFilter,
  ]);

  useEffect(() => {
    setFilterDataByTab((prev) => ({
      ...prev,
      [selctedTabIndex]: { ...defaultFilter },
    }));
  }, [selctedTabIndex]);

  const total = rfqData?.hits?.total?.value || 0;

  // Handler for pagination component
  const handlePageChange = (selected: number) => {
    setPage(selected);
  };

  return (
    <>
      <motion.section
        className="table-tabs rounded poContainer"
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        <Tabs
          options={options}
          updateState={updateOptions}
          selectedTab={selctedTabIndex}
        />

        <div className="mt-5">
          <motion.div variants={pageChildVariants}>
            <h2 className="table-title ">List</h2>
            <TableHeader
              isCalendar={false}
              customFilter
              statusOptions={['Filter 1']}
              onFilter={() => setOpen(!open)}
              selctedTabIndex={selctedTabIndex}
              searchPlaceholder="Search by name,id"
              setOnDiscussSearch={setOnDiscussSearch}
              setOpenSearch={setOpenSearch}
              setAcceptedSearch={setAcceptedSearch}
              setRejectedSearch={setRejectedSearch}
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
          </motion.div>
          <motion.div variants={pageChildVariants}>
            {(options[0]?.status || selctedTabIndex === '0') && (
              <Spinner show={loading}>
                <OpenRFQ data={rfqData} selctedTabIndex={selctedTabIndex} />
              </Spinner>
            )}
            {(options[1]?.status || selctedTabIndex === '1') && (
              <Spinner show={loading}>
                <InvitedRFQ data={rfqData} selctedTabIndex={selctedTabIndex} />
              </Spinner>
            )}
            {(options[2]?.status || selctedTabIndex === '2') && (
              <Spinner show={loading}>
                <AppliedRFQ data={rfqData} selctedTabIndex={selctedTabIndex} />
              </Spinner>
            )}
            {(options[3]?.status || selctedTabIndex === '3') && (
              <Spinner show={loading}>
                <CancelledRFQ data={rfqData} selctedTabIndex={selctedTabIndex} />
              </Spinner>
            )}
          </motion.div>
          {open && (
            <Filters
              onClose={() => setOpen(false)}
              setOpenFormData={handleFilterApply}
              openFormData={
                filterDataByTab[selctedTabIndex as TabIndex] || defaultFilter
              }
              selctedTabIndex={selctedTabIndex}
            />
          )}
        </div>
      </motion.section>
      {/* Pagination */}
      {total !== 0 && (
        <CustomPagination
          totalItems={total}
          currentPage={page}
          pageSize={PAGE_SIZE}
          onPageChange={handlePageChange}
        />
      )}
    </>
  );
};

export default RFQ;
