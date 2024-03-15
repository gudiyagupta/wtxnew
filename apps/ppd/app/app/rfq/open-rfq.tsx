"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const OpenRFQ = () => {
  const router = useRouter();
  return (
    <div>
      <div className="container rfq-container1">
        {[...new Array(10)]?.map((item) => (
          <RFQCard type="open" key={item} onView={() => router.push('/app/rfq-details/open-rfq')} />
        ))}
      </div>
    </div>
  );
};

export default OpenRFQ;
