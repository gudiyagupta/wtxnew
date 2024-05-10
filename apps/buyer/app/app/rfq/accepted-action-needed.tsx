'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card-1';

const AcceptedActionNeeded = () => {
  const router = useRouter();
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
          value: '$200',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Raise RFQ',
          handler: () => {
            router.push('/app/rfq/raise-rfq');
          },
        },
        {
          type: 'outlined',
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/accepted');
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
        {
          name: 'Action Needed',
          type: 'basic',
        },
      ],
    },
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
          value: '$200',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Raise RFQ',
          handler: () => {
            router.push('/app/rfq/view-details/raise-rfq');
          },
        },
        {
          type: 'outlined',
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/accepted');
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
        {
          name: 'Action Needed',
          type: 'basic',
        },
      ],
    },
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
          value: '$200',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Raise RFQ',
          handler: () => {
            router.push('/app/rfq/view-details/raise-rfq');
          },
        },
        {
          type: 'outlined',
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/accepted');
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
          value: '$200',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Raise RFQ',
          handler: () => {
            router.push('/app/rfq/view-details/raise-rfq');
          },
        },
        {
          type: 'outlined',
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/accepted');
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
    </div>
  );
};

export default AcceptedActionNeeded;
