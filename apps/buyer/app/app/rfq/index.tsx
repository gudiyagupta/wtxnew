'use client';
// third-party
import React, { useEffect, useState } from 'react';
// custom
import { TableHeader } from '../../../components/table-header/TableHeader';
import Tabs from '../../../components/custom-tab/index';
import RaisedRFQ from './raised';
import OngoingRFQ from './ongoing';
import AcceptedActionNeeded from './accepted-action-needed';
import CancelledRFQ from './cancelled';
import {
  BUYER_RFQGOX_ACCEPTEDVIEW,
  BUYER_RFQGOX_ONGOINGVIEW,
  BUYER_RFQGOX_RAISEARRANGELOGISTICS,
  BUYER_RFQGOX_RAISEDVIEW,
  BUYER_RFQGOX_RAISEOPENRFQ,
  BUYER_RFQGOX_REJECTEDVIEW,
  BUYER_RFQPPD_ACCEPTEDVIEW,
  BUYER_RFQPPD_ONGOINGVIEW,
  BUYER_RFQPPD_RAISEDPPDRFQ,
  BUYER_RFQPPD_RAISEDVIEW,
  BUYER_RFQPPD_REJECTEDVIEW,
  BUYER_RFQSELLER_ACCEPTEDVIEW,
  BUYER_RFQSELLER_ONGOINGVIEW,
  BUYER_RFQSELLER_RAISEDVIEW,
  BUYER_RFQSELLER_RAISEOPENRFQ,
  BUYER_RFQSELLER_REJECTEDVIEW,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { useQuery } from '@apollo/client';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import useRfq from './useRfq';
import WarningModal from 'apps/buyer/components/modal/WarningModal';
import { getKycStatus } from 'apps/buyer/utils/functions';

const RfqTabData = (props: any) => {
  const { TabType } = props;
  const { buyerID } = useRfq();

  const [viewDetails, setViewDetails] = useState(false);
  const [RaisedsearchParam, setRisedSearchParam] = useState<string>('');
  const [OngoingsearchParam, setOngoingSearchParam] = useState<string>('');
  const [CancelsearchParam, setCancelSearchParam] = useState<string>('');
  const [SellerAccepredsearchParam, setSellerAccepredSearchParam] =
    useState<string>('');
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [selectedAcceptedTab, setSelectedAcceptedTab] = useState('0');
  const [alertText, setAlertText] = useState<{ line1: string; line2: string }>({
    line1: '',
    line2: ''
  })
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

  const [showOnboardingAlert, SetShowOnboardingAlert] =
    useState<boolean>(false);

  const { data } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerID,
    },
    skip: !buyerID,
  });

  const buyerData = data?.getBuyer?.data;

  // function to check onboarding status
  const handleCheckOnboarding = () => {
    const isOnboardingComplete = buyerData && buyerData?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true)
      setAlertText({
        line1: 'Please complete your onboarding before sending a quote.',
        line2: 'To complete onboarding, please click Yes.'
      })
      return false
    }
    const rawKycFlag = getKycStatus(buyerData?.kyc ?? null)
    const isKycDone = !rawKycFlag

    if (!isKycDone) {
      SetShowOnboardingAlert(true)
      setAlertText({
        line1: 'Please complete your KYC before sending a quote.',
        line2: 'To complete KYC, please click Yes.'
      })
      return false
    }
    const isBankAccountAdded = buyerData && buyerData?.isAccountAdded
    if (!isBankAccountAdded) {
      SetShowOnboardingAlert(true)
      setAlertText({
        line1: 'Please add your bank account before sending a quote.',
        line2: 'To add bank account, please click Yes.'
      })
      return false
    }
    return true
  }

  const trackTabView = (index: number, updatedStatus: any) => {
    let eventName = '';

    const eventMap: Record<string, string[]> = {
      TransX: [
        BUYER_RFQGOX_RAISEDVIEW,
        BUYER_RFQGOX_ONGOINGVIEW,
        BUYER_RFQGOX_ACCEPTEDVIEW,
        BUYER_RFQGOX_REJECTEDVIEW,
      ],
      PPD: [
        BUYER_RFQPPD_RAISEDVIEW,
        BUYER_RFQPPD_ONGOINGVIEW,
        BUYER_RFQPPD_ACCEPTEDVIEW,
        BUYER_RFQPPD_REJECTEDVIEW,
      ],
      Seller: [
        BUYER_RFQSELLER_RAISEDVIEW,
        BUYER_RFQSELLER_ONGOINGVIEW,
        BUYER_RFQSELLER_ACCEPTEDVIEW,
        BUYER_RFQSELLER_REJECTEDVIEW,
      ],
    };

    if (eventMap[TabType] && eventMap[TabType][index]) {
      eventName = eventMap[TabType][index];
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
    // Trigger Mixpanel event
    trackTabView(index, updatedStatus);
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
              searchPlaceholder="Search By Name, Id"
              SearchValue={
                selctedTabIndex === '0'
                  ? RaisedsearchParam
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
                  const isAllowed: boolean = handleCheckOnboarding();
                  if (!isAllowed) return;
                  {
                    TabType === 'Seller'
                      ? (window.location.href = '/app/rfq/raise-open-rfq')
                      : TabType === 'PPD'
                        ? (window.location.href = '/app/rfq/raise-rfq-ppd')
                        : (window.location.href = '/app/rfq/raise-rfq-transx');
                  }
                  let eventName = '';

                  if (TabType === 'TransX') {
                    eventName = BUYER_RFQGOX_RAISEOPENRFQ;
                  } else if (TabType === 'PPD') {
                    eventName = BUYER_RFQPPD_RAISEDPPDRFQ;
                  } else {
                    eventName = BUYER_RFQSELLER_RAISEOPENRFQ;
                  }

                  trackMixpanelEvent(eventName);
                }}
                className="btn-filled width-160px ms-1"
              >
                {TabType === 'PPD'
                  ? 'Raise Open PPD RFQ'
                  : TabType === 'TransX'
                    ? 'Raise Open GoX RFQ'
                    : 'Raise Open RFQ'}
              </button>
              {TabType === 'TransX' && (
                <button
                  className="btn-filled width-160px"
                  onClick={() => {
                    const isAllowed: boolean = handleCheckOnboarding();
                    if (isAllowed) {
                      window.location.href = '/app/rfq/shipment-option';
                      trackMixpanelEvent(BUYER_RFQGOX_RAISEARRANGELOGISTICS);
                    }
                  }}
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
              RaisedSearchParam={RaisedsearchParam}
              TabType={TabType}
            />
          </>
        )}
        {(options[1]?.status || selctedTabIndex === '1') && (
          <>
            <OngoingRFQ
              viewDetails={viewDetails}
              setViewDetails={setViewDetails}
              OngoingsearchParam={OngoingsearchParam}
              TabType={TabType}
            />
          </>
        )}
        {(options[2]?.status || selctedTabIndex === '2') && (
          <AcceptedActionNeeded
            SellerAcceptedSearchParam={SellerAccepredsearchParam}
            TabType={TabType}
          />
        )}

        {(options[3]?.status || selctedTabIndex === '3') && (
          <CancelledRFQ
            CancelSearchParam={CancelsearchParam}
            TabType={TabType}
          />
        )}

        {/* onboarding alert modal */}
        {showOnboardingAlert && (
          <WarningModal
            handleAlert={() => {
              SetShowOnboardingAlert(false);
              window.location.href = '/app/profile';
            }}
            handleClose={() => {
              SetShowOnboardingAlert(false);
            }}
            textLine1={alertText.line1}
            textLine2={alertText.line2}
          />
        )}
      </div>
    </div>
  );
};

export default RfqTabData;
