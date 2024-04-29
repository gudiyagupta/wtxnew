"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import SendQuote from '../../../components/modal/send-open-quote';

const OpenRFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false)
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
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard data={data} type="open-rfq" index={index}  onSendQuote={() => setOpen(true)} key={item} onView={() => router.push('/app/rfq-details/open-rfq')} />
        ))}
      </div>
      {open && <SendQuote onClose={() => setOpen(false)} />}
    </div>
  );
};

export default OpenRFQ;
