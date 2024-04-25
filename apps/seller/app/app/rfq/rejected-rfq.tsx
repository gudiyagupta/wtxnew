"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import ViewRejectedQuote from '../../../components/modal/view-rejected-quote';

const RejectedRfq = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false)
  const data = {
    title: "RFQ ID:",
    title_value: "#xxxxxx",
    btn_value: "Invited Rfq",
    subtitle1: "Product Name",
    subtitle2: "Quantity : ",
    subtitle2_value: "1000Units",
    subtitle3:"Amount :",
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
    {
        key: "RFQ Rejected On",
        value: "dd/mm/yyyy"
      },
  ]
  }
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard data={data} index={index} type="rejected-rfq" onSendQuote={() => setOpen(true)} key={item}  />
        ))}
      </div>
      {open && <ViewRejectedQuote onClose={() => setOpen(false)}  />}
    </div>
  );
};

export default RejectedRfq;
