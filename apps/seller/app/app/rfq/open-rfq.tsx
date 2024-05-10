"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { useQuery } from '@apollo/client';
import { GET_OPEN_RFQ_LIST } from '../../../../seller/graphql/queries/rfq';
import moment from 'moment';
const OpenRFQ = () => {
  const router = useRouter();

  const data = {
    title: "RFQ ID:",
    title_value: "#xxxxxx",
    subtitle1: "Product Name",
    subtitle2: "Quantity : ",
    subtitle2_value: "1000Units",
    items:[{
      key: "RFQ Posted By: ",
      value: "User Name",
    },
   ],
    features: [{
      key: "Current Bids",
      value: "29"
    },
   
    {
      key: "RFQ Posted On",
      value: "8/02/24"
    },
  ]
  }

  // const { data } = useQuery(GET_OPEN_RFQ_LIST, {
  //   variables: {
  //     filter: {
  //       sortBy: null,
  //     },
  //   },
  // });

  // const res = data?.getOpenRFQList?.data;

  // const newArray: {
  //   title: string;
  //   title_value: string;
  //   subtitle1: string;
  //   subtitle2: string;
  //   subtitle2_value: string;
  //   items: { key: string; value: string }[];
  //   features: { key: string; value: any }[];
  // }[] = [];

  // console.log(res, 'open rfq data');

  // res?.forEach((item: any, index: number) => {
  //   const newItem = {
  //     title: 'RFQ ID:',
  //     image: `${item.productImage ?? ''}`,
  //     title_value: `${item.id}`,
  //     subtitle1: `${item.productName}`,
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: `${item.quantity} Units`,
  //     items: [
  //       {
  //         key: 'RFQ Posted By: ',
  //         value: 'User Name',
  //       },
  //     ],
  //     features: [
  //       {
  //         key: 'Current Bids',
  //         value: item?.currentBids?.toString() ? item?.currentBids?.toString() : 29 ,
  //       },
  //       {
  //         key: 'RFQ Posted On',
  //         value: moment(item.createdAt).format('DD/MM/YYYY'),
  //       },
  //     ],
  //   };
  //   newArray.push(newItem);
  // });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard data={data} type="open-rfq" index={index} key={item} onSendQuote={() => router.push(`/app/open-rfq-quote-form/${1}`)} />
        ))}
         {/* {newArray?.map((item: any, index: number) => (
          <RFQCard
            data={item}
            type="open-rfq"
            key={item}
            index={index}
            onSendQuote={() => router.push(`/app/open-rfq-quote-form/${1}`)}
          />
        ))} */}
      </div>
    </div>
  );
};

export default OpenRFQ;
