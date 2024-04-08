"use client";
import React from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../../components/cards/rfq-card';

const PreviousVersionList = (props:any) => {
  const router = useRouter();
  const data = {
    // title: "Vehicle Number",
    // title_value: "#xxxxxx",
    subtitle2: "Version:",
    subtitle1: "PO ID:#XXXXXX",
    subtitle2_value: "1",
    image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png",
    items:[{
      key: "Date:dd/mm/yyyy",
    //   value: "dd/mm/yyyy",
    },
    // {
    //   key: "Capacity: ",
    //   value: "100 TN",
    // }],
    // features: [{
    //   key: "Added Date",
    //   value: "10/01/24"
    // },
  ]
  }
  return (
    <div>
      <div className="container rfq-container1">
        {[...new Array(10)]?.map((item) => (
          <RFQCard data={data} onDiscontinue={() => props.setOpen(true)} type="previous_version_list" key={item} />
        ))}
      </div>
    </div>
  );
};

export default PreviousVersionList;
