'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsCard from '../../../components/cards/rfq-card';

const AcceptedPPD = (props: any) => {
  const { viewDetails, setViewDetails } = props;
  const router = useRouter();
  const data = [
    {
      successText: 'New quotes received!',
      title: 'PO ID: ',
      title_value: '#xxxxxx',
      subtitle1: 'Dragon Fruit Fresh',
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
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            setViewDetails(true);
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
          name: 'PPD RFQ Raised',
          type: 'basic',
        },
      ],
    },
    {
      title: 'PO ID: ',
      title_value: '#xxxxxx',
      subtitle1: 'Dragon Fruit Fresh',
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
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/ppd-po-received');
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
          name: 'PPD PO Recieved',
          type: 'basic',
        },
      ],
    },
  ];
  const data1 = [
    {
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-dkd5ssshyum.png',
      successText: 'Quote updated!',
      title: 'Quote ID: ',
      title_value: '#xxxxxx',
      // subtitle1: 'Dragon Fruit Fresh',
      items: [
        {
          key: 'Sent By: ',
          value: 'Hush Packers',
          index: 0,
        },
        {
          key: 'Sent Date: ',
          value: 'dd/mm/yy',
          index: 1,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$75',
          index: 2,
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
          name: 'View Quote',
          handler: () => {
            router.push('/app/rfq/view-details/quote');
          },
        },
      ],
    },
    {
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lzb5fdsaxqg.png',
      title: 'PO ID: ',
      title_value: '#xxxxxx',
      subtitle1: 'Dragon Fruit Fresh',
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
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Quote',
          handler: () => {
            router.push('/app/rfq/view-details/quote');
          },
        },
      ],
    },
  ];
  return (
    <div className=''>
      <div className="container rfq-container1 p-0 m-0">
        {viewDetails && (
          <div className="d-flex justify-content-between detail-top-box2 ms-2 border-0">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container"
              onClick={() => setViewDetails(false)}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '010101',
                }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">View Details</h5>
            </div>
          </div>
        )}
        {!viewDetails &&
          data?.map((item) => (
            <RFQCard
              data={item}
              type="open"
              key={item}
              onView={() => router.push('/app/rfq-details/open-rfq')}
            />
          ))}
        {viewDetails &&
          data1?.map((item) => (
            <>
              <ViewDetailsCard
                data={item}
                type="open"
                key={item}
                onView={() => router.push('/app/rfq-details/open-rfq')}
              />
            </>
          ))}
      </div>
    </div>
  );
};

export default AcceptedPPD;
