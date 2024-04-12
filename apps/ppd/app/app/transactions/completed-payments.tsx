"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import Filters from '../../../components/modal/send-reminder';

const IncomingPayments = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const data = {
    title: "Invoice ID:",
    title_value: "#xxxxxx",
    subtitle1: "Product Name",
    subtitle2: "Payment Amount: ",
    subtitle2_value: "$345.16",
    image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png",
    items:[{
      key: "To: ",
      value: "User Name",
    },
    {
      key: "PO ID: ",
      value: "#xxxxxxxx",
    }],
    features: [{
      key: "Payment Proof",
      value: "Abc_file.jpeg"
    },
    {
      key: "Transaction ID",
      value: "BN54635413685463"
    },
    {
      key: "Payment Mode",
      value: "Offline"
    },
    {
      key: "Payment Date",
      value: "10/01/24"
    }
  ]
  }
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item) => (
          <RFQCard data={data} type="completed-payment" onSendReminder={() => setOpen(true)} key={item} onView={() => router.push('/app/rfq-details/open-rfq')} />
        ))}
      </div>
      {open && <Filters onClose={() => setOpen(false)} />}
    </div>
  );
};

export default IncomingPayments;
