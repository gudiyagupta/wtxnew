'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

import RFQCard from '../../../components/cards/rfq-card-1';
import ConfirmationModal from '../../../components/modal/confirmation-modal';

const RaisedRFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const data = [
    {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'Sourcing Quantity: ',
          value: '2 tons',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Cancel RFQ',
          handler: () => {
            setOpen(true);
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/raised');
          },
        },
      ],
      labels: [
        {
          name: 'Open RFQ',
          type: 'basic',
        },
        {
          name: 'Seller',
          type: 'basic',
        },
        {
          name: 'Active',
          type: 'success',
        },
      ],
    },
    {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh Red Onion Price',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'Quantity Ordered: ',
          value: '13 Units',
          index: 0,
        },
        {
          key: 'Amount: ',
          value: '$4550',
          index: 0,
        },
        {
          key: 'Sent to: ',
          value: 'Amber Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'RFQ Expiry Date: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
      ],
      labels: [
        {
          name: 'Invited RFQ',
          type: 'basic',
        },
        {
          name: 'Seller',
          type: 'basic',
        },
        {
          name: 'Active',
          type: 'success',
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'Cancel RFQ',
          handler: () => {
            setOpen(true);
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/invited');
          },
        },
      ],
    },
    {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh Mangos',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'Quantity Ordered: ',
          value: '13 Units',
          index: 0,
        },
        {
          key: 'Amount: ',
          value: '$4550',
          index: 0,
        },
        {
          key: 'Sent to: ',
          value: 'Amber Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'RFQ Expiry Date: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
      ],
      labels: [
        {
          name: 'Invited RFQ',
          type: 'basic',
        },
        {
          name: 'Seller',
          type: 'basic',
        },
        {
          name: 'Expired',
          type: 'error',
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Raise Again',
          handler: () => {
            router.push('/app/rfq/raise-again');
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/invited');
          },
        },
      ],
    },
  ];
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {data?.map((item) => (
          <RFQCard
            data={item}
            type="open"
            key={item}
            onView={() => router.push('/app/rfq-details/open-rfq')}
          />
        ))}
      </div>
      {open && (
        <ConfirmationModal
          title="Cancel Confirmation"
          subtitle="Are you sure you want to cancel this RFQ?"
          btnName1="Yes"
          btnName2="No"
          onClose={() => setOpen(false)}
          successHandler={() => {
            toast.success('RFQ cancelled successfully!');
            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default RaisedRFQ;
