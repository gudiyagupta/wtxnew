'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const VehiclesList = () => {
  const router = useRouter();
  const data = {
    title: 'Current Vehicle Number: ',
    title_value: '#xxxxxx',
    subtitle1: 'Driver Name',
    subtitle2: 'Driver Phone: ',
    subtitle2_value: '(316) 555-0127',
    image:
      'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
    items: [
      {
        key: 'Email: ',
        value: 'driver@email.com',
      },
      {
        key: 'License Number: ',
        value: 'STXXSEXXXX',
      },
    ],
    features: [
      {
        key: 'Added Date',
        value: '10/01/24',
      },
    ],
  };
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item) => (
          <RFQCard
            data={data}
            type="drivers_list"
            key={item}
            onView={() => {
              router.push('/app/driver-details')
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default VehiclesList;
