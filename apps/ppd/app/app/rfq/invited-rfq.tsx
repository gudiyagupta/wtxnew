'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import RejectInvitedRfq from '../../../components/modal/rejected-invited-rfq';
import moment from 'moment';
import { PPD_RFQ_ONGOINING_VIEW_QUOTE } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
import { useQuery } from '@apollo/client';
import { GET_ONBOARDING_PROGRESS } from 'apps/ppd/graphql/queries/profile';
import ConfirmationModal from 'apps/ppd/components/modal/confirmation-modal';
import { formatUnit } from '@wtx/helper';
import CancelQuoteModal from 'apps/ppd/components/modal/cancel-quote-modal';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const InvitedRFQ = (props: any) => {
  const apiData = props?.data?.hits?.hits;
  const [rejectRfq, setRejectRfq] = useState(false);
    const [openconfirmation,setOpenConfirmation]=useState(false)
   const [openCancel,setOpenCancel]=useState(false)
    const [QuoteId,setQuoteId]=useState('')
  const router = useRouter();

  const [showOnboardingAlert, SetShowOnboardingAlert] =
    useState<boolean>(false);

  // api - get onboarding progress
  const { data: onboardingProgressData } = useQuery(GET_ONBOARDING_PROGRESS);

  // function to check onboarding status
  const handleCheckOnboarding = () => {
    if (
      onboardingProgressData?.getOnboardingProgress?.step1Completed &&
      onboardingProgressData?.getOnboardingProgress?.step2Completed &&
      onboardingProgressData?.getOnboardingProgress?.step3Completed
    ) {
      return true;
    } else {
      return false;
    }
  };

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    quoteId:string;
    subtitle2_value: string;
    items: { key: string; value: string }[];
    features: { key: string; value: any }[];
  }[] = [];

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'RFQ ID:',
      image: `${item?._source?.attachments?.[0]?.url ?? ''}`,
      title_value: item?._source?.id,
      subtitle1: `${item?._source?.productName}`,
      quoteId:item?._source?.quoteId,
      subtitle2: 'RFQ Posted By: ',
      subtitle2_value: `${item?._source?.buyerName}`,
      change_request: `${item?._source?.changeRequest?.[0]?.message ?? ''}`,
      items: [
        {
          key: 'Quantity Ordered: ',
          value: `${item?._source?.quantity} ${formatUnit(item?._source?.unit)}`,
        },
        {
          key: 'Sent Quotation By: ',
          value: moment(item?._source?.expiryDate).format('MM/DD/YYYY'),
        },
      ],
      features: [
        // {
        //   key: 'Pickup',
        //   value: `${item?._source.pickUpAddress?.city ?? 'City Name'}, ${
        //     item?._source.pickUpAddress?.state ?? 'State'
        //   }`,
        // },
        // {
        //   key: 'Delivery',
        //   value: `${item?._source?.deliveryAddress?.[0].city ?? 'City Name'}, ${
        //     item?._source?.deliveryAddress?.[0].state ?? 'State'
        //   }`,
        // },
        {
          key: 'Expected Delivery (Days)',
          value: item?._source?.estimateTime,
        },
        {
          key: 'Posted On',
          value: moment(item?._source?.createdAt).format('MM/DD/YYYY'),
        },
      ],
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
                layoutId={`invited-rfq-${item?.title_value ?? index}`}
                style={{ willChange: 'transform, opacity' }}
              >
                <RFQCard
                  data={item}
                  type="invite"
                  onCacelQuote={()=>{
                      setOpenConfirmation(true)
                      setQuoteId(item?.quoteId)
                    }}
                  onView={() => {
                    const isOnboarded: boolean = handleCheckOnboarding();
                    if (!isOnboarded) {
                      SetShowOnboardingAlert(true);
                      return;
                    } else {
                      window.location.href = `/app/rfq-details/invited-${item.title_value}`;
                      trackMixpanelEvent(PPD_RFQ_ONGOINING_VIEW_QUOTE, {
                        id: item.title_value,
                      });
                    }
                  }}
                  onReject={() => setRejectRfq(true)}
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

        {rejectRfq && <RejectInvitedRfq onClose={() => setRejectRfq(false)} />}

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
            textLine1="Please complete your onboarding before sending quote."
            textLine2="To complete onboarding, please click yes."
          />
        )}
         {openconfirmation && (
            <ConfirmationModal
              title="Cancel Quote"
                subtitle="Are you sure you want to cancel this quote? This action cannot be undone."
              btnName1="Yes, Cancel"
              btnName2="No, Keep Quote"
              onClose={() => setOpenConfirmation(false)}
              successHandler={() => {
                setOpenCancel(true)              
              }}
            />
          )}
          {
            openCancel &&
           <CancelQuoteModal
            quoteId={QuoteId}
          
           
            onClose={() => {setOpenCancel(false)
                setOpenConfirmation(false);
            }}/>
          }
      </div>
    </div>
  );
};

export default InvitedRFQ;
