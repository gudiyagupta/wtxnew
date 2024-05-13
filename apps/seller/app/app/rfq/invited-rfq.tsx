"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { useQuery } from '@apollo/client';
import { GET__INVITED_RFQ_LIST } from '../../../graphql/queries/rfq';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

const InvitedRfq = () => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);

  const data = {
    title: "RFQ ID:",
    title_value: "#xxxxxx",
    subtitle1: "Product Name",
    subtitle2: "Quantity:",
    subtitle2_value: "1000Units",
    subtitle3:"Amount:",
    subtitle3_value: "$100.00",
    items:[{
      key: "RFQ Posted By: ",
      value: "User Name",
    },
    {
        key: "Send Quotation By: ",
        value: "dd/mm/yyyy",
      }
   ],
    features: [{
      key: "Expected ready for pick up",
      value: "2 Days"
    },
    {
      key: "RFQ Posted On",
      value: "dd/mm/yyyy"
    },
  ]
  }

  // const { data, loading } = useQuery(GET__INVITED_RFQ_LIST, {
  //   variables: {
  //     filter: {
  //       sortBy: null,
  //     },
  //   },
  // });

  // useEffect(() => {
  //   if (!loading) {
  //     const res = data?.getInvitedRFQList?.data;
  //     const updatedArray = res?.map((item: any) => ({
  //       title: 'RFQ ID:',
  //       image: `${item.productImage ?? ''}`,
  //       title_value: `${item.id}`,
  //       subtitle1: `${item.productName}`,
  //       subtitle2: 'Quantity Ordered: ',
  //       subtitle2_value: `${item.quantity} ${item.unit}`,
  //       subtitle3:"Amount:",
  //       // static data
  //       subtitle3_value: "$100.00",
  //       items: [
  //         {
  //           key: 'RFQ Posted By: ',
  //           // static data
  //           value: 'User Name',
  //         },
  //         {
  //           key: 'Send Quotation by: ',
  //           // static data
  //           value: 'dd/mm/yyyy',
  //         },
  //       ],
  //       features: [
  //         {
  //           key: 'Expected Ready for pick up',
  //           // static data
  //           value: '2 days',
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
          <RFQCard data={data} index={index} type="invited-rfq" onSendQuote={() => router.push(`/app/invited-rfq-submit-quote/${1}`)} key={item}  />
        ))}
        {/* <Spinner show={spinner}>
          {newArray?.map((item: any, index: number) => (
            <RFQCard
              data={item}
              type="invited-rfq"
              key={item}
              index={index}
              onSendQuote={() => router.push(`/app/invited-rfq-submit-quote/${1}`)}
            />
          ))}
        </Spinner> */}
      </div>
    </div>
  );
};

export default InvitedRfq;
