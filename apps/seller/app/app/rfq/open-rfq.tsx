'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { useQuery } from '@apollo/client';
import { GET_OPEN_RFQ_LIST } from '../../../../seller/graphql/queries/rfq';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
const OpenRFQ = () => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);

  const data = {
    title: 'RFQ ID:',
    title_value: '#xxxxxx',
    subtitle1: 'Product Name',
    subtitle2: 'Quantity : ',
    subtitle2_value: '1000Units',
    items: [
      {
        key: 'RFQ Posted By: ',
        value: 'User Name',
      },
    ],
    features: [
      {
        key: 'Current Bids',
        value: '29',
      },

      {
        key: 'RFQ Posted On',
        value: '8/02/24',
      },
    ],
  };

  // const { data, loading } = useQuery(GET_OPEN_RFQ_LIST, {
  //   variables: {
  //     filter: {
  //       sortBy: null,
  //     },
  //   },
  // });

  // useEffect(() => {
  //   if (!loading) {
  //     const res = data?.getOpenRFQList?.data;
  //     const updatedArray = res?.map((item: any) => ({
  //       title: 'RFQ ID:',
  //       image: `${item.productImage ?? ''}`,
  //       title_value: `${item.id}`,
  //       subtitle1: `${item.productName}`,
  //       subtitle2: 'Quantity Ordered: ',
  //       subtitle2_value: `${item.quantity} Units`,
  //       items: [
  //         {
  //           key: 'RFQ Posted By: ',
  //           value: 'User Name',
  //         },
  //       ],
  //       features: [
  //         {
  //           key: 'Current Bids',
  //           value: item?.currentBids?.toString()
  //             ? item?.currentBids?.toString()
  //             : '29',
  //         },
  //         {
  //           key: 'RFQ Posted On',
  //           value: moment(item.createdAt).format('DD/MM/YYYY'),
  //         },
  //       ],
  //     }));
  //     setNewArray(updatedArray);
  //     showSpinner(false);
  //   }
  // }, [data, loading]);
  
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard data={data} type="open-rfq" index={index} key={item} onSendQuote={() => router.push(`/app/open-rfq-quote-form/${1}`)} />
        ))}

        {/* <Spinner show={spinner}>
          {newArray?.map((item: any, index: number) => (
            <RFQCard
              data={item}
              type="open-rfq"
              key={index}
              index={index}
              onSendQuote={() => router.push(`/app/open-rfq-quote-form/${1}`)}
            />
          ))}
        </Spinner> */}
      </div>
    </div>
  );
};

export default OpenRFQ;
