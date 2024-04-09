'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../../components/cards/rfq-card';

const ViewVersionList = (props: any) => {
  const router = useRouter();
  const data = {
    title: 'Version:',
    title_value: '1',
    subtitle1: 'Quote Id: ######',
    // subtitle1_value: '######',
    image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png",
    items: [
      {
        key: 'Send by: Carrier User Name',
      },
      {
        key: 'Send Date: dd/mm/yyyy',
      },
    ],
  };
  return (
    <div>
      <div className="container rfq-container1">
        {[...new Array(3)]?.map((item) => (
          <RFQCard
            data={data}
            onDiscontinue={() => props.setOpen(true)}
            type="view_version"
            key={item}
          />
        ))}
      </div>
    </div>
  );
};

export default ViewVersionList;
