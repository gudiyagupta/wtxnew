'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../components/cards/rfq-card';
import ViewCancelReason from '../../../components/modal/view-cancel-reason';
import { WTX_LOGO_URL } from 'apps/ppd/utils/constants';
import { formatDate } from 'apps/ppd/utils';
import { PPD_RFQ_REJECTED_VIEW_DETAIL } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const CancelledRFQ = (props: any) => {
  const apiData = props?.data?.hits?.hits;
  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    image: string;
    isShowBtn: boolean;
    items: { key: string; value: string }[];
    features: { key: string; value: string }[];
  }[] = [];
  const router = useRouter();
  const [viewReason, setViewReason] = useState(false);

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'RFQ ID:',
      title_value: `${item?._source?.id}`,
      subtitle1: `${item?._source?.productName}`,
      subtitle2: 'RFQ Posted By:',
      subtitle2_value: `${item?._source?.buyerName}`,
      image: item?._source?.productImage || WTX_LOGO_URL,
      isShowBtn: false,
      items: [
        {
          key: 'Cancelled By: ',
          value: `${item?._source?.buyerName}`,
        },
        {
          key: 'Reason to Cancel: ',
          value: `${
            item?._source?.reason
              ? item?._source?.reason?.length > 29
                ? item?._source?.reason.substring(1, 30) + '...'
                : item?._source?.reason
              : 'N/A'
          }`,
        },
      ],
      features: [
        {
          key: 'Cancelled On',
          value: formatDate(
            item?._source?.acceptedQuote?.quoteDetails?.updatedAt
          ),
        },
      ],
    };
    newArray.push(newItem);
  });

  // const data = {
  //   title: 'RFQ ID:',
  //   title_value: '#xxxxxx',
  //   subtitle1: 'Product Name',
  //   subtitle2: 'RFQ Posted By: ',
  //   subtitle2_value: 'User Name',
  //   image:
  //     'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png',
  //   items: [
  //     {
  //       key: 'Cancelled By: ',
  //       value: 'User Name',
  //     },
  //     {
  //       key: 'Reason to Cancel: ',
  //       value: 'Lorem ipsum dolor sit amet consectetur.',
  //     },
  //   ],
  //   features: [
  //     {
  //       key: 'Cancelled On',
  //       value: '8/02/24',
  //     },
  //   ],
  // };

  // const cancelData = Array.from({ length: 10 }, (_) => {
  //   return {
  //     ...data,
  //   };
  // });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.length > 0 ? (
          newArray?.map((item: any, index: number) => (
            <motion.div
              key={item.title_value}
              custom={index}
              variants={cardExitVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
              layoutId={`cancelled-rfq-${item?.title_value ?? index}`}
              style={{ willChange: 'transform, opacity' }}
            >
              <RFQCard
                onCancel={() => setViewReason(true)}
                data={item}
                type="cancel"
                onView={() => {
                  router.push(`/app/rfq-details/cancel-${item.title_value}`);
                  trackMixpanelEvent(PPD_RFQ_REJECTED_VIEW_DETAIL, {
                    id: item.title_value,
                  });
                }}
              />
            </motion.div>
          ))
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-8">
              <i className="fa fa-warning me-2" />
              No Result Found
            </h3>
          </div>
        )}
      </div>
      {viewReason && <ViewCancelReason onClose={() => setViewReason(false)} />}
    </div>
  );
};

export default CancelledRFQ;
