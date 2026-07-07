'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

import AcceptPoRequest from '../../../components/modal/accept-po-request';
import RFQCard from '../../../components/cards/rfq-card';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const PoRequests = () => {
  const router = useRouter();
  const [acceptPo, setAcceptPo] = useState(false);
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
        key: 'Current Version',
        value: '29',
      },
      {
        key: 'Pickup',
        value: 'City Name, State',
      },
      {
        key: 'Delivery',
        value: 'City Name, State',
      },
      {
        key: 'Delivery Date',
        value: '8/02/24',
      },
      {
        key: 'Posted On',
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
            layoutId={`po-request-${index}`}
            style={{ willChange: 'transform, opacity' }}
          >
            <RFQCard
              data={data}
              onAcceptPo={() => setAcceptPo(true)}
              type="po_requests"
              onRequestChange={() =>
                router.push('/app/purchase-order/change-request')
              }
              onView={() => router.push('/app/rfq-details/open-rfq')}
            />
          </motion.div>
        ))}
      </div>
      {acceptPo && <AcceptPoRequest onClose={() => setAcceptPo(false)} />}
    </div>
  );
};

export default PoRequests;
