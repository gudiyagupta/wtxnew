"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const OpenRFQ = () => {
  const router = useRouter();
  const data = {
    title: "RFQ ID:",
    title_value: "#xxxxxx",
    subtitle1: "Product Name",
    subtitle2: "Quantity Ordered: ",
    subtitle2_value: "1000Units",
    // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
    items:[{
      key: "RFQ Posted By: ",
      value: "User Name",
    },
    {
      key: "Send Quotation By: ",
      value: "8/02/24",
    }],
    features: [{
      key: "Current Bids",
      value: "29"
    },
    {
      key: "Pickup",
      value: "City Name, State"
    },
    {
      key: "Delivery",
      value: "City Name, State"
    },
    {
      key: "Expected Delivery",
      value: "8/02/24"
    },
    {
      key: "Posted On",
      value: "8/02/24"
    },
  ]
  }
  
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item) => (
          <RFQCard data={data} type="open" key={item} onView={() => router.push('/app/rfq-details/open-rfq')} />
        ))}
      </div>
    </div>
  );
};

export default OpenRFQ;
