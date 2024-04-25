"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import ViewAcceptedQuote from '../../../components/modal/view-accepted-quote';

const AcceptedRfq = () => {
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
    // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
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
        key: "RFQ Accepted On",
        value: "dd/mm/yyyy"
      },
  ]
  }
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard data={data} index={index} type="accepted-rfq" onSendQuote={() => setOpen(true)} key={item}  />
        ))}
      </div>
      {open && <ViewAcceptedQuote onClose={() => setOpen(false)} />}
    </div>
  );
};

export default AcceptedRfq;
