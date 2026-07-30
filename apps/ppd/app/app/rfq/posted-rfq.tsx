'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const PostedRFQ = () => {
  const router = useRouter();
  const data = {
    title: 'RFQ ID:',
    title_value: 'xxxxxx',
    subtitle1: 'Product Name',
    subtitle2: 'Quantity Ordered: ',
    subtitle2_value: '1000Units',
    items: [
      {
        key: 'RFQ Posted By: ',
        value: 'User Name',
      },
      {
        key: 'Send Quotation By: ',
        value: '8/02/24',
      },
    ],
    features: [
      {
        key: 'Quotations Received',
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
        key: 'Expected Delivery',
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
          <RFQCard
            data={data}
            key={index}
            type="posted"
            cancel={true}
            onView={
              () => {
                window.location.href = `/app/rfq-details/posted`;
              }
              // router.push(`/app/rfq-details/posted`)
            }
            onViewReceivedQuote={
              () => (window.location.href = 'app/rfq/view-received-quotations')
              // router.push('app/rfq/view-received-quotations')
            }
          />
        ))}
      </div>
    </div>
  );
};

export default PostedRFQ;
