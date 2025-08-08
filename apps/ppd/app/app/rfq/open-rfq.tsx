'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import moment from 'moment';
import toast from 'react-hot-toast';
import { PPD_RFQ_OPEN_VIEW_SEND_QUOTE } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { GET_ONBOARDING_PROGRESS } from 'apps/ppd/graphql/queries/profile';
import { useQuery } from '@apollo/client';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';

const OpenRFQ = (props: any) => {
  const router = useRouter();
  const apiData = props?.data?.hits?.hits || [];
  const currentDate = new Date();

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
    id: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    items: { key: string; value: string }[];
    features: { key: string; value: any }[];
  }[] = [];

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'RFQ ID:',
      image: `${
        item?._source?.attachments?.[0]?.type === 'image'
          ? item?._source?.attachments?.[0]?.url
          : ''
      }`,
      title_value: item?._source?.id,
      id: item?._source?.id,
      subtitle1: `${item?._source?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?._source?.quantity} ${item?._source?.unit}`,
      buyerId: item?._source?.buyerId,
      buyerName: item?._source?.buyerName,
      buyerImage: '',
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
        // {
        //   key: 'Pickup',
        //   value: `${item.pickUpAddress?.city ?? 'City Name'}, ${
        //     item.pickUpAddress?.state ?? 'State'
        //   }`,
        // },
        // {
        //   key: 'Delivery',
        //   value: `${item?.deliveryAddress?.[0].city ?? 'City Name'}, ${
        //     item?.deliveryAddress?.[0].state ?? 'State'
        //   }`,
        // },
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
          name:
          
            item?.expiryDate !== null &&
            currentDate > new Date(item?.expiryDate)
              ? 'Expired'
              : 'Active',
          type:
            item?.expiryDate !== null &&
            currentDate > new Date(item?.expiryDate)
              ? 'error'
              : 'success',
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
              <RFQCard
                data={item}
                type="open"
                key={index}
                index={index}
                id={item.title_value}
                onView={() => {
                  const isOnboarded: boolean = handleCheckOnboarding();
                  if (!isOnboarded) {
                    SetShowOnboardingAlert(true);
                    return;
                  } else {
                    window.location.href = `/app/rfq-details/open-rfq-${item?.id}/`;
                    trackMixpanelEvent(PPD_RFQ_OPEN_VIEW_SEND_QUOTE, {
                      id: item?.id,
                    });
                  }
                }}
              />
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
          textLine1="Please complete your onboarding before sending quote."
          textLine2="To complete onboarding, please click yes."
        />
      )}
    </div>
  );
};

export default OpenRFQ;
