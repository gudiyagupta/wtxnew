'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../../components/cards/rfq-card';

const PreviousVersionList = (props: any) => {
  const router = useRouter();
  const data = {
    subtitle2: 'Version:',
    subtitle1: 'PO ID:#XXXXXX',
    subtitle2_value: '1',
    image:
      'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png',
    items: [
      {
        key: 'Date:dd/mm/yyyy',
      },
    ],
  };
  return (
    <div>
      <div className="container rfq-container1">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard
            data={data}
            onDiscontinue={() => props.setOpen(true)}
            type="previous_version_list"
            key={index}
          />
        ))}
      </div>
    </div>
  );
};

export default PreviousVersionList;
