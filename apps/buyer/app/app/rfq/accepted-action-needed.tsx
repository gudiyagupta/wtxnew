'use client';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import { BUYER_GET_RFQ_LIST } from '../../../graphql/queries';
import RFQCard from '../../../components/cards/rfq-card-1';

const AcceptedActionNeeded = (props: any) => {
  const [data, setData] = useState([]);
  const router = useRouter();
  const { acceptedsellerfilter } = props;
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: acceptedsellerfilter,
    },
  });
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: `# ${item?.id}`,
        subtitle1: item?.quote?.productName || 'N/A',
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
                value: `$ ${Math.round(item?.quote?.overallPrice)}`,
                index: 1,
              },
            ],

        actions: [
          !item?.ppdRFQId && {
            type: 'outlined',
            name: 'Raise RFQ',
            handler: () => {
              localStorage.setItem('raise-rfq-details', JSON.stringify(item));
              router.push(`/app/rfq/raise-rfq`);
            },
          },
          !item?.ppdPoId &&
            item?.ppdRFQId && {
              type: 'outlined',
              name: 'Raise Again',
              handler: () => {
                router.push(
                  `/app/rfq/raise-again/${item?.id}/${
                    item?.openRFQ ? 'Open' : 'Invited'
                  }`
                );
              },
            },
          {
            type: 'outlined',
            name: 'Message',
            handler: () => {
              // Handler function for the Message action when item.openRFQ is true
              if (item?.quote?.sellerId) {
                localStorage.setItem(
                  'mDetails',
                  JSON.stringify({
                    sellerId: item?.quote?.sellerId,
                    name: item?.quote?.sellerName,
                    image: item?.quote?.sellerImage?.image,
                  })
                );
                router.push('/app/message');
              } else {
                toast.error('No Seller Exist!');
              }
            },
          },
          {
            type: 'outlined',
            name: 'View Details',
            handler: () => {
              router.push(
                `/app/rfq/view-details/accepted/seller/${item?.sellerPoId}`
              );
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
          item?.ppdRFQId
            ? ''
            : {
                name: 'Action Needed',
                type: 'basic',
              },
        ],
      };
    });
    setData(list);
  };
  useEffect(() => {
    getRaisedList();
  }, [RaisedProduct, acceptedsellerfilter]);

  return (
    <Spinner show={loading}>
      <div>
        <div className="container rfq-container1 p-0 m-0">
          {data?.length !== 0 ? (
            data?.map((item) => (
              <RFQCard
                data={item}
                type="open"
                key={item}
                onView={() => router.push('/app/rfq-details/open-rfq')}
              />
            ))
          ) : (
            <div className="d-flex align-items-center justify-content-center py-10">
              <p className="f-16">No Data To Display</p>
            </div>
          )}
        </div>
      </div>
    </Spinner>
  );
};

export default AcceptedActionNeeded;
