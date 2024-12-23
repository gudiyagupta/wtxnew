'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { TableHeader } from '../../../components/table-header/TableHeader';
import Tabs from '../../../components/custom-tab/index';
import Filters from '../../../components/modal/rfq-filter';
import CancelFilters from '../../../components/modal/rfq-cancelled';
import AcceptedSellerFilter from '../../../components/modal/rfq-accepted-seller-filter';
import OngoingDetailFilter from '../../../components/modal/ongoing-view-detail-filter';
import RaisedRFQ from './raised';
import OngoingRFQ from './ongoing';
import AcceptedActionNeeded from './accepted-action-needed';
import CancelledRFQ from './cancelled';
import RfqFilters from '../../../components/modal/rfq-filter-accepted';

const RfqTabData = (props: any) => {
  const [open, setOpen] = useState(false);
  const { TabType } = props;
  const router = useRouter();
  const [viewDetails, setViewDetails] = useState(false);
  const [RiasedsearchParam, setRisedSearchParam] = useState<string>('');
  const [OngoingsearchParam, setOngoingSearchParam] = useState<string>('');
  const [CancelsearchParam, setCancelSearchParam] = useState<string>('');
  const [SellerAccepredsearchParam, setSellerAccepredSearchParam] =
    useState<string>('');
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [selectedAcceptedTab, setSelectedAcceptedTab] = useState('0');
  const [RaisedFilter, SetRaisedFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Raised',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
    type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [SelectRaisedFilter, setSelectRaisedFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Raised',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
        type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [CancelledFilter, SetCancelledFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Cancelled',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
        type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [SelectCancelledFilter, setSelectCancelledFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Cancelled',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
        type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [OngoingFilter, SetOngoingFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Ongoing_Discussion',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
        type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [SelectOngoingFilter, setSelectOngoingFIlter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Ongoing_Discussion',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
        type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [acceptedsellerfilter, SetacceptedSellerFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Accepted',
    createdFor:
      TabType === 'Seller'
        ? 'Seller'
        : TabType === 'PPD'
        ? 'PPD'
        : TabType === 'TransX'
        ? 'Transx'
        : '',
        type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
  });
  const [SelectacceptedSellerFilter, setSelectacceptedsellerfilter] =
    useState<any>({
      sort: 'NEW_TO_OLD',
      status: 'Accepted',
      createdFor:
        TabType === 'Seller'
          ? 'Seller'
          : TabType === 'PPD'
          ? 'PPD'
          : TabType === 'TransX'
          ? 'Transx'
          : '',
          type: TabType === 'Seller' ? undefined : TabType === 'PPD' ? 'Open' : undefined,
    });
  const [acceptedSellerCustomSelected, setAcceptedSellerCustomSelected] =
    useState(false);
  const [customSelected, setCustomSelected] = useState(false);
  const [CancelleldcustomSelected, setCancelledCustomSelected] =
    useState(false);
  const [OngoingcustomSelected, setOngoingCustomSelected] = useState(false);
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
      name: 'Cancelled',
      status: false,
    },
  ]);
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
    setSelctedTabIndex(getTabIndex);
  }, [options, selectedAcceptedTab]);
  useEffect(() => {
    if (selctedTabIndex === '0') {
      setOngoingSearchParam('');
      setSellerAccepredSearchParam('');
      setCancelSearchParam('');
    } else if (selctedTabIndex === '1') {
      setRisedSearchParam('');
      setSellerAccepredSearchParam('');
      setCancelSearchParam('');
    } else if (selctedTabIndex === '2') {
      setRisedSearchParam('');

      setOngoingSearchParam('');
      setCancelSearchParam('');
    } else {
      setOngoingSearchParam('');
      setSellerAccepredSearchParam('');
      setRisedSearchParam('');
    }
  }, [selctedTabIndex]);
  return (
    <div className="table-tabs rounded poContainer custom-tab-container">
      <Tabs
        options={options}
        updateState={updateOptions}
        selectedTab={selctedTabIndex}
      />
      <div className="mt-1">
        <div className="d-flex flex-column flex-sm-row justify-content-end w-100 align-items-center mb-n5 mt-n2">
          <div className="w-100 w-sm-75">
            <TableHeader
              isCalendar={false}
              customFilter
              statusOptions={['Filter 1']}
              onFilter={() => {
                setOpen(!open);
              }}
              searchPlaceholder="Search By Name,Id"
              SearchValue={
                selctedTabIndex === '0'
                  ? RiasedsearchParam
                  : selctedTabIndex === '1'
                  ? OngoingsearchParam
                  : selctedTabIndex === '2'
                  ? SellerAccepredsearchParam
                  : selctedTabIndex === '3'
                  ? CancelsearchParam
                  : ''
              }
              onChange={(e: any) => {
                selctedTabIndex === '0'
                  ? setRisedSearchParam(e.target.value)
                  : selctedTabIndex === '1'
                  ? setOngoingSearchParam(e.target.value)
                  : selctedTabIndex === '2'
                  ? setSellerAccepredSearchParam(e.target.value)
                  : selctedTabIndex === '3'
                  ? setCancelSearchParam(e.target.value)
                  : '';
              }}
            />
          </div>
          {(options[0]?.status || selctedTabIndex === '0') && (
            <div className="d-flex gap-2">
              <button
                onClick={() => {
                  {
                    TabType === 'Seller'
                      ? (window.location.href = '/app/rfq/raise-open-rfq')
                      : TabType === 'PPD'
                      ? (window.location.href = '/app/rfq/raise-rfq-ppd')
                      : (window.location.href = '/app/rfq/raise-rfq-transx');
                  }
                }}
                className="btn-filled width-160px ms-1"
              >
                {TabType === 'PPD'
                  ? '   Raise Open PPD  RFQ'
                  : TabType === 'TransX'
                  ? 'Raise Open TransX RFQ'
                  : '    Raise Open RFQ'}
              </button>
              {TabType === 'TransX' && (
                <button
                  className="btn-filled width-160px"
                  onClick={() =>
                    (window.location.href = '/app/rfq/shipment-option')
                  }
                >
                  Arrange Logistics
                </button>
              )}
            </div>
          )}
        </div>
        {(options[0]?.status || selctedTabIndex === '0') && (
          <>
            <RaisedRFQ
              RaisedFilter={RaisedFilter}
              RiasedsearchParam={RiasedsearchParam}
              TabType={TabType}
            />
          </>
        )}
        {(options[1]?.status || selctedTabIndex === '1') && (
          <>
            <OngoingRFQ
              OngoingFilter={OngoingFilter}
              viewDetails={viewDetails}
              setViewDetails={setViewDetails}
              OngoingsearchParam={OngoingsearchParam}
              TabType={TabType}
            />
          </>
        )}
        {(options[2]?.status || selctedTabIndex === '2') && (
          <AcceptedActionNeeded
            acceptedsellerfilter={acceptedsellerfilter}
            SellerAccepredsearchParam={SellerAccepredsearchParam}
            TabType={TabType}
          />
        )}

        {(options[3]?.status || selctedTabIndex === '3') && (
          <CancelledRFQ
            CancelledFilter={CancelledFilter}
            CancelsearchParam={CancelsearchParam}
            TabType={TabType}
          />
        )}

        {/* FIlters  */}
        {open && (options[3]?.status || selctedTabIndex === '3') ? (
          // Cancelled List filter
          <CancelFilters
            CancelleldcustomSelected={CancelleldcustomSelected}
            setCancelledCustomSelected={setCancelledCustomSelected}
            SetCancelledFilter={SetCancelledFilter}
            SelectCancelledFilter={SelectCancelledFilter}
            setSelectCancelledFilter={setSelectCancelledFilter}
            onClose={() => setOpen(false)}
            TabType={TabType}
          />
        ) : open && (options[2]?.status || selctedTabIndex === '2') ? (
          // Accepted List FIlter
          <AcceptedSellerFilter
            acceptedSellerCustomSelected={acceptedSellerCustomSelected}
            setAcceptedSellerCustomSelected={setAcceptedSellerCustomSelected}
            SetacceptedSellerFilter={SetacceptedSellerFilter}
            SelectacceptedSellerFilter={SelectacceptedSellerFilter}
            setSelectacceptedsellerfilter={setSelectacceptedsellerfilter}
            onClose={() => setOpen(false)}
            TabType={TabType}
          />
        ) : open &&
          (options[1]?.status ||
            selctedTabIndex === '1' ||
            options[0]?.status ||
            selctedTabIndex === '0') ? (
          viewDetails ? (
            // Ongoing details filter
            <OngoingDetailFilter onClose={() => setOpen(false)} />
          ) : options[1]?.status || selctedTabIndex === '1' ? (
            // Ongoing list filter
            <RfqFilters
              OngoingcustomSelected={OngoingcustomSelected}
              setOngoingCustomSelected={setOngoingCustomSelected}
              SetOngoingFilter={SetOngoingFilter}
              SelectOngoingFilter={SelectOngoingFilter}
              setSelectOngoingFIlter={setSelectOngoingFIlter}
              onClose={() => setOpen(false)}
              TabType={TabType}
            />
          ) : (
            // Riased list filter
            <Filters
              customSelected={customSelected}
              setCustomSelected={setCustomSelected}
              SetRaisedFilter={SetRaisedFilter}
              SelectRaisedFilter={SelectRaisedFilter}
              setSelectRaisedFilter={setSelectRaisedFilter}
              onClose={() => setOpen(false)}
              TabType={TabType}
            />
          )
        ) : (
          <></>
        )}
      </div>
    </div>
  );
};

export default RfqTabData;
