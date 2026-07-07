'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const CompletedPO = () => {
  const router = useRouter();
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
        key: 'PO Raised By: ',
        value: 'User Name',
      },
      {
        key: 'RFQ ID: ',
        value: '#xxxxxx',
      },
    ],
    features: [
      {
        key: 'Delivery',
        value: 'City Name, State',
      },
      {
        key: 'Delivery Date',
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
            layoutId={`completed-po-${index}`}
            style={{ willChange: 'transform, opacity' }}
          >
            <RFQCard
              data={data}
              type="completed-po"
              cancel={true}
              onView={() => router.push(`/app/rfq-details/posted`)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CompletedPO;
