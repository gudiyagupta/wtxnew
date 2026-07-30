'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

import QuotationCard from '../../../../../components/cards/quotation-card';

const QuotationDetailsList = (props: any) => {
  const router = useRouter();
  const data = {
    title: 'Version:',
    title_value: '1',
    subtitle1: 'Quote Id: ######',
    // subtitle1_value: '######',
    image:
      'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png',
    items: [
      {
        key: 'Date: dd/mm/yyyy',
      },
    ],
  };
  return (
    <div>
      <div className="container rfq-container1">
        {[...new Array(3)]?.map((item, index) => (
          <QuotationCard
            data={data}
            onDiscontinue={() => props.setOpen(true)}
            type="previous_quotation_details"
            key={index}
          />
        ))}
      </div>
    </div>
  );
};

export default QuotationDetailsList;
