'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

import RFQCard from '../../../components/cards/rfq-card';
import { GET_OPEN_RFQ_LIST } from '../../../../seller/graphql/queries/rfq';

const OpenRFQ = (props: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const { openfilter } = props;

  const { data, loading } = useQuery(GET_OPEN_RFQ_LIST, {
    variables: {
      filter: openfilter,
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getOpenRFQList?.data;
      const updatedArray = res?.map((item: any) => ({
        id: `${item?.id}`,
        title: 'RFQ ID:',
        image:
          item?.attachments?.length !== 0
            ? item?.attachments?.[0]?.url
            : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"',
        title_value: `${item?.id}`,
        subtitle1: `${item?.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item?.quantity} Units`,
        items: [
          {
            key: 'RFQ Posted By: ',
            value: `${
              item.buyerData?.name
                ? item.buyerData?.name
                : item?.buyerName
                ? item?.buyerName
                : 'N/A'
            }`,
          },
        ],
        features: [
          {
            key: 'Current Bids',
            value: item?.currentBids?.toString()
              ? item?.currentBids?.toString()
              : '29',
          },
          {
            key: 'RFQ Posted On',
            value: moment(item.createdAt).format('DD/MM/YYYY'),
          },
        ],
      }));
      setNewArray(updatedArray);
      showSpinner(false);
    }
  }, [data, loading, openfilter]);

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner || loading}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="open-rfq"
                  key={index}
                  index={index}
                  onSendQuote={() => {
                    router.push(`/app/open-rfq-quote-form/${item.id}`);
                  }}
                />
              ))}
            </>
          ) : (
            <div className="text-center py-3">
              <h3 className="m-0 text-muted py-4">
                <i className="fa fa-warning me-2" />
                No List Found
              </h3>
            </div>
          )}
        </Spinner>
      </div>
    </div>
  );
};

export default OpenRFQ;
