'use client';
import { useQuery } from '@apollo/client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import moment from 'moment';

import RFQCard from '../../../components/cards/rfq-card-1';
import ConfirmationModal from '../../../components/modal/confirmation-modal';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';

const RaisedRFQ = () => {
  const router = useRouter();
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const currentDate = new Date();
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: {
        sort: 'NEW_TO_OLD',
        status: 'Raised',
      },
    },
  });
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: item?.id,
        subtitle1: item?.productName,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item?.quantity} ${item?.unit}`,
        items: item?.openRFQ
          ? [
              {
                key: 'Sourcing Quantity: ',
                value: `${item?.quantity} ${item?.unit}`,
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: moment(item?.createdAt)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
            ]
          : [
              {
                key: 'Quantity Ordered: ',
                value: `${item?.quantity} ${item?.unit}`,
                index: 0,
              },
              {
                key: 'Amount: ',
                value: Math.round(item?.productUnitPrice * item?.quantity),
                index: 0,
              },
              {
                key: 'Sent to: ',
                value: item?.sellerName,
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: moment(item?.createdAt)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
              {
                key: 'RFQ Expiry Date: ',
                value: moment(item?.expiryDate)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
            ],

        actions: item?.openRFQ
          ? [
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
                  router.push(`/app/rfq/view-details/raised/open/${item?.id}`);
                },
              },
            ]
          : [
              {
                type:
                  currentDate > new Date(item?.expiryDate) ? '' : 'outlined',
                name: 'Message',
                handler: () => {
                  //
                },
              },
              {
                type: 'outlined',
                name:
                  currentDate > new Date(item?.expiryDate)
                    ? 'Raised Again'
                    : 'Cancel RFQ',
                handler: () => {
                  setOpen(true);
                },
              },
              {
                type: 'outlined',
                name: 'View Details',
                handler: () => {
                  router.push(`/app/rfq/view-details/raised/invited/${item?.id}`);
                },
              },
            ],

        labels: [
          {
            name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
            type: 'basic',
          },
          {
            name: 'Seller',
            type: 'basic',
          },
          {
            name:
              item?.expiryDate !== null &&
              currentDate > new Date(item?.expiryDate)
                ? 'Expired'
                : 'Active',
            type:
              item?.expiryDate !== null &&
              currentDate > new Date(item?.expiryDate)
                ? 'error'
                : 'success',
          },
        ],
      };
    });
    setData(list);
  };
  useEffect(() => {
    getRaisedList();
  }, [RaisedProduct]);
  // const data = [
  //   {
  //     title: 'RFQ ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Product Name',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '1000Units',
  //     items: [
  //       {
  //         key: 'Sourcing Quantity: ',
  //         value: '2 tons',
  //         index: 0,
  //       },
  //       {
  //         key: 'Posted on: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //     ],
  //     actions: [
  //       {
  //         type: 'outlined',
  //         name: 'Cancel RFQ',
  //         handler: () => {
  //           setOpen(true);
  //         },
  //       },
  //       {
  //         type: 'outlined',
  //         name: 'View Details',
  //         handler: () => {
  //           router.push('/app/rfq/view-details/raised');
  //         },
  //       },
  //     ],
  //     labels: [
  //       {
  //         name: 'Open RFQ',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Seller',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Active',
  //         type: 'success',
  //       },
  //     ],
  //   },
  //   {
  //     title: 'RFQ ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Fresh Red Onion Price',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '1000Units',
  //     items: [
  //       {
  //         key: 'Quantity Ordered: ',
  //         value: '13 Units',
  //         index: 0,
  //       },
  //       {
  //         key: 'Amount: ',
  //         value: '$4550',
  //         index: 0,
  //       },
  //       {
  //         key: 'Sent to: ',
  //         value: 'Amber Farms',
  //         index: 0,
  //       },
  //       {
  //         key: 'Posted on: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //       {
  //         key: 'RFQ Expiry Date: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //     ],
  //     labels: [
  //       {
  //         name: 'Invited RFQ',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Seller',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Active',
  //         type: 'success',
  //       },
  //     ],
  //     actions: [
  //       {
  //         type: 'outlined',
  //         name: 'Message',
  //         handler: () => {
  //           //
  //         },
  //       },
  //       {
  //         type: 'outlined',
  //         name: 'Cancel RFQ',
  //         handler: () => {
  //           setOpen(true);
  //         },
  //       },
  //       {
  //         type: 'outlined',
  //         name: 'View Details',
  //         handler: () => {
  //           router.push('/app/rfq/view-details/invited');
  //         },
  //       },
  //     ],
  //   },
  //   {
  //     title: 'RFQ ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Fresh Mangos',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '1000Units',
  //     items: [
  //       {
  //         key: 'Quantity Ordered: ',
  //         value: '13 Units',
  //         index: 0,
  //       },
  //       {
  //         key: 'Amount: ',
  //         value: '$4550',
  //         index: 0,
  //       },
  //       {
  //         key: 'Sent to: ',
  //         value: 'Amber Farms',
  //         index: 0,
  //       },
  //       {
  //         key: 'Posted on: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //       {
  //         key: 'RFQ Expiry Date: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //     ],
  //     labels: [
  //       {
  //         name: 'Invited RFQ',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Seller',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Expired',
  //         type: 'error',
  //       },
  //     ],
  //     actions: [
  //       {
  //         type: 'outlined',
  //         name: 'Raise Again',
  //         handler: () => {
  //           router.push('/app/rfq/raise-again');
  //         },
  //       },
  //       {
  //         type: 'outlined',
  //         name: 'View Details',
  //         handler: () => {
  //           router.push('/app/rfq/view-details/invited');
  //         },
  //       },
  //     ],
  //   },
  // ];
  return (
    <Spinner show={loading}>
      <div className="container rfq-container1 p-0 m-0">
        {data &&
          data?.map((item: any) => (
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
    </Spinner>
  );
};

export default RaisedRFQ;
