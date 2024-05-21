'use client';
import { useQuery } from '@apollo/client';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsCard from '../../../components/cards/rfq-card';

const AcceptedPPD = (props: any) => {
  const { viewDetails, setViewDetails } = props;

  const router = useRouter();
  const [data, setData] = useState([]);
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: {
        sort: 'NEW_TO_OLD',
        status: 'Accepted',
      },
    },
  });
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        successText: item?.updateType,
        title: 'PO ID:',
        title_value: `# ${item?.ppdPoId}`,
        subtitle1: item?.productName || 'N/A',
        items: [
          {
            key: 'Sourcing Quantity: ',
            value: `${item?.quantity} ${item?.unit}`,
            index: 0,
          },
          {
            key: 'Seller Name: ',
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
            key: 'Overall Estimated Amount: ',
            value: `$ ${Math.round(item?.productUnitPrice * item?.quantity)}`,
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
            name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
            type: 'basic',
          },
          {
            name: 'Seller',
            type: 'basic',
          },
          {
            name: 'Seller PO Received',
            type: 'basic',
          },
          item?.ppdRFQId && {
            name: 'PPD RFQ Raised',
            type: 'basic',
          },
          item?.ppdPoId && {
            name: 'PPD PO Received',
            type: 'basic',
          },

          ,
        ],
      };
    });
    setData(list);
  };
  useEffect(() => {
    getRaisedList();
  }, [RaisedProduct]);

  const data1 = [
    {
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-dkd5ssshyum.png',
      successText: 'Quote updated!',
      title: 'Quote ID: ',
      title_value: '#xxxxxx',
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
  ];
  return (
    <Spinner show={loading}>
      <div className="">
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
                <h5 className="back-button m-0">Details</h5>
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
    </Spinner>
  );
};

export default AcceptedPPD;
