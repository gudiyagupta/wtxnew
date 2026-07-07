'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../components/cards/rfq-card';
import ViewCancelReason from '../../../components/modal/view-cancel-reason';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const CancelledPO = () => {
  const router = useRouter();
  const [viewReason, setViewReason] = useState(false);
  const data = {
    title: 'PO ID:',
    title_value: '#xxxxxx',
    subtitle1: 'Product Name',
    subtitle2: 'Quantity Ordered: ',
    subtitle2_value: '1000Units',
    image:
      'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-suh3tn4usq.jpg',
    items: [
      {
        key: 'PO Cancelled By: ',
        value: 'User Name',
      },
      {
        key: 'Reason to Cancel: ',
        value: 'lorem Epsom dolor a met sit, contestable.',
      },
    ],
    features: [
      {
        key: 'Cancelled Date',
        value: '8/02/24',
      },
    ],
  };
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <motion.div
            key={index}
            custom={index}
            variants={cardExitVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            layout
            layoutId={`cancelled-po-${index}`}
            style={{ willChange: 'transform, opacity' }}
          >
            <RFQCard
              onCancel={() => setViewReason(true)}
              data={data}
              type="cancelled-po"
              cancel={true}
              onView={() => router.push(`/app/rfq-details/cancel`)}
            />
          </motion.div>
        ))}
      </div>
      {viewReason && <ViewCancelReason onClose={() => setViewReason(false)} />}
    </div>
  );
};

export default CancelledPO;
