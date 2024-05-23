'use client';
import { useQuery } from '@apollo/client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

import RFQCard from '../../../components/cards/rfq-card-1';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';

const OngoingRFQ = (props: any) => {
  const router = useRouter();
  const { viewDetails, setViewDetails } = props;
  const [data, setData] = useState([]);
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: {
        sort: 'NEW_TO_OLD',
        status: 'Ongoing_Discussion',
      },
    },
  });
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: `# ${item?.id}`,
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
              item?.openRFQ
                ? router.push(`/app/rfq/view-details/ongoing/open/${item?.id}`)
                : router.push(
                    `/app/rfq/view-details/ongoing/invited/${item?.id}`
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
        ],
      };
    });
    setData(list);
  };
  useEffect(() => {
    getRaisedList();
  }, [RaisedProduct]);

  return (
    <Spinner show={loading}>
      <div>
        <div className="container rfq-container1 p-0 m-0">
          {viewDetails && (
            <div className="d-flex justify-content-between detail-top-box2 border-0 ms-2 mb-n3">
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
          {!viewDetails && data?.length !== 0 ? (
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

export default OngoingRFQ;
