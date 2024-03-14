"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const InvitedRFQ = () => {
  const router = useRouter();
  return (
    <div>
      <div className="container rfq-container1">
        {[...new Array(10)]?.map((item) => (
          <RFQCard key={item} accept={true} onView={() => router.push('/app/rfq-details/invited')} />
        ))}
      </div>
    </div>
  );
};

export default InvitedRFQ;
