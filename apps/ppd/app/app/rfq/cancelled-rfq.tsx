'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../components/cards/rfq-card';
import ViewCancelReason from '../../../components/modal/view-cancel-reason';

const CancelledRFQ = (props: any) => {
  const router = useRouter();
  const [viewReason, setViewReason] = useState(false);
  const data = {
    title: 'RFQ ID:',
    title_value: '#xxxxxx',
    subtitle1: 'Product Name',
    subtitle2: 'RFQ Posted By: ',
    subtitle2_value: 'User Name',
    image:
      'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png',
    items: [
      {
        key: 'Cancelled By: ',
        value: 'User Name',
      },
      {
        key: 'Reason to Cancel: ',
        value: 'Lorem ipsum dolor sit amet consectetur.',
      },
    ],
    features: [
      {
        key: 'Cancelled On',
        value: '8/02/24',
      },
    ],
  };

  const cancelData = Array.from({ length: 10 }, (_) => {
    return {
      ...data,
    };
  });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {cancelData?.map((item: any) => (
          <RFQCard
            onCancel={() => setViewReason(true)}
            data={data}
            key={item}
            type="cancel"
            onView={() => router.push(`/app/rfq-details/cancel`)}
          />
        ))}
      </div>
      {viewReason && <ViewCancelReason onClose={() => setViewReason(false)} />}
    </div>
  );
};

export default CancelledRFQ;
