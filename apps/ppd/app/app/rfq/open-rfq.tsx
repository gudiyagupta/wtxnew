'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import moment from 'moment';
import toast from 'react-hot-toast';
import { PPD_RFQ_OPEN_VIEW_SEND_QUOTE } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { useQuery } from '@apollo/client';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
import { FETCH_BANK_LIST, GET_USER_DATA } from 'apps/ppd/graphql/queries';
import { getKycStatus } from 'apps/ppd/utils';
import { formatUnit } from '@wtx/helper';
import Cookies from 'js-cookie';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const OpenRFQ = (props: any) => {
  const router = useRouter();
  const apiData = props?.data?.hits?.hits || [];
  const currentDate = new Date();
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)
  const [alertText, setAlertText] = useState<{ line1: string; line2: string }>({
    line1: '',
    line2: ''
  })
  const userId =
    typeof window !== 'undefined'
      ? Cookies.get('userId') || ''
      : ''

  const { data: userData} = useQuery(GET_USER_DATA, {
      variables: {
        getUserId: userId,
      },
      skip: !userId,
    });
    
  const ppdUserDetail = userData?.getUser?.data
    const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'PPD',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });

  const handleCheckOnboarding = () => {
    const isOnboardingComplete = ppdUserDetail && ppdUserDetail?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true)
      setAlertText({
        line1: 'Please complete your onboarding before sending a quoute.',
        line2: 'To complete onboarding, please click Yes.'
      })
      return false
    }
    const rawKycFlag = getKycStatus(ppdUserDetail?.kyc ?? null)
    const isKycDone = !rawKycFlag

    if (!isKycDone) {
      SetShowOnboardingAlert(true)
      setAlertText({
        line1: 'Please complete your KYB before sending a quoute.',
        line2: 'To complete KYB, please click Yes.'
      })
      return false
    }
    const isBankAccountAdded = ppdUserDetail && ppdUserDetail?.isAccountAdded
    if (!isBankAccountAdded && !bankListData?.fetchPlaidDetail?.accounts) {
      SetShowOnboardingAlert(true)
      setAlertText({
        line1: 'Please add your bank account before sending a quote.',
        line2: 'To add bank account, please click Yes.'
      })
      return false
    }
    return true
  }

  const newArray: {
    title: string;
    title_value: string;
    id: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    items: { key: string; value: string }[];
    features: { key: string; value: any }[];
  }[] = [];

  apiData?.forEach((item: any, index: number) => {
    const isExpired = item._source?.expiryDate !== null && 
                     currentDate > new Date(item._source?.expiryDate);
    
    const newItem = {
      title: 'RFQ ID:',
      image: `${item?._source?.attachments?.[0]?.type === 'image'
        ? item?._source?.attachments?.[0]?.url
        : ''
        }`,
      title_value: item?._source?.id,
      id: item?._source?.id,
      subtitle1: `${item?._source?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?._source?.quantity} ${formatUnit(item?._source?.unit)}`,
      buyerId: item?._source?.buyerId,
      buyerName: item?._source?.buyerName,
      buyerImage: '',
      isExpired: isExpired,
      items: [
        {
          key: 'RFQ Posted By: ',
          value: `${item?._source?.buyerName}`,
        },
        {
          key: 'Send Quotation By: ',
          value: moment(item?._source?.expiryDate).format('MM/DD/YYYY'),
        },
      ],
      features: [
        {
          key: 'Current Bids',
          value: item?._source?.currentBids?.toString(),
        },
        {
          key: 'Expected Delivery (Days)',
          value: item._source?.estimateTime,
        },
        {
          key: 'Posted On',
          value: moment(item._source?.createdAt).format('DD/MM/YYYY'),
        },
      ],
      labels: [
        {
          name: isExpired ? 'Expired' : 'Active',
          type: isExpired ? 'error' : 'success'
        }
      ]
    };
    newArray.push(newItem);
  });
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.length > 0 ? (
          <>
            {newArray?.map((item: any, index: number) => (
              <motion.div
                key={index}
                custom={index}
                variants={cardExitVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
                layoutId={`open-rfq-${item?.id ?? index}`}
                style={{ willChange: 'transform, opacity' }}
              >
                <RFQCard
                  data={item}
                  type="open"
                  index={index}
                  id={item.title_value}
                  onView={() => {
                    const isAllowed: boolean = handleCheckOnboarding()
                    if (isAllowed) {
                      window.location.href = `/app/rfq-details/open-rfq-${item?.id}/`;
                      trackMixpanelEvent(PPD_RFQ_OPEN_VIEW_SEND_QUOTE, {
                        id: item?.id,
                      });
                    }
                  }}
                />
              </motion.div>
            ))}
          </>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-8">
              <i className="fa fa-warning me-2" />
              No Result Found
            </h3>
          </div>
        )}
      </div>
      {/* onboarding alert modal */}
      {showOnboardingAlert && (
        <AlertWarningModal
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
  );
};

export default OpenRFQ;
