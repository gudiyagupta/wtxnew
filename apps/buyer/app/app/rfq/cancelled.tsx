'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';

const CancelledRFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const data = [
    {
      title: 'PO ID:',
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
          key: 'Seller Name: ',
          value: 'Rush Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$75',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            setOpen(true)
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
          name: 'Seller PO Recieved',
          type: 'basic',
        },
      ],
    },
    {
      title: 'PO ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh Red Onion Price',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'Sourcing Quantity: ',
          value: '2 tons',
          index: 0,
        },
        {
          key: 'Seller Name: ',
          value: 'Amber Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$200',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            setOpen(true)
          },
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
          name: 'Seller PO Recieved',
          type: 'basic',
        },
      ],
    },
    {
      title: 'PO ID:',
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
          key: 'Seller Name: ',
          value: 'Rush Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$75',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            setOpen(true)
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
          name: 'Seller PO Recieved',
          type: 'basic',
        },
      ],
    },
    {
      title: 'PO ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh Mangoes',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'Sourcing Quantity: ',
          value: '2 tons',
          index: 0,
        },
        {
          key: 'Seller Name: ',
          value: 'Amber Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$200',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            setOpen(true)
          },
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
          name: 'Seller PO Recieved',
          type: 'basic',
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
      {open && <ViewDetailsModal onClose={() => setOpen(false)} />}
    </div>
  );
};

export default CancelledRFQ;
