'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const VehiclesList = () => {
  const router = useRouter();
  const data = [
    {
      title: 'Current Vehicle Number: ',
      title_value: 'XX12YY5468',
      subtitle1: 'Driver Name',
      subtitle2: 'Driver Phone: ',
      subtitle2_value: '+1 123 456 7890',
      type: 'Assigned',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
      items: [
        {
          key: 'Email: ',
          value: 'username@email.com',
        },
        {
          key: 'License Number: ',
          value: 'ST XX EP XXXX',
        },
      ],
      features: [
        {
          key: 'Added Date',
          value: '10/01/24',
        },
      ],
    },

    {
      title: 'Current Vehicle Number: ',
      title_value: 'XX12YY5468',
      subtitle1: 'Driver Name',
      subtitle2: 'Driver Phone: ',
      subtitle2_value: '+1 123 456 7890',
      type: 'Free',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
      items: [
        {
          key: 'Email: ',
          value: 'username@email.com',
        },
        {
          key: 'License Number: ',
          value: 'ST XX EP XXXX',
        },
      ],
      features: [
        {
          key: 'Added Date',
          value: '10/01/24',
        },
      ],
    },

    {
      title: 'Current Vehicle Number: ',
      title_value: 'XX12YY5468',
      subtitle1: 'Driver Name',
      subtitle2: 'Driver Phone: ',
      subtitle2_value: '+1 123 456 7890',
      type: 'Assigned',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
      items: [
        {
          key: 'Email: ',
          value: 'username@email.com',
        },
        {
          key: 'License Number: ',
          value: 'ST XX EP XXXX',
        },
      ],
      features: [
        {
          key: 'Added Date',
          value: '10/01/24',
        },
      ],
    },

    {
      title: 'Current Vehicle Number: ',
      title_value: 'XX12YY5468',
      subtitle1: 'Driver Name',
      subtitle2: 'Driver Phone: ',
      subtitle2_value: '+1 123 456 7890',
      type: 'Free',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
      items: [
        {
          key: 'Email: ',
          value: 'username@email.com',
        },
        {
          key: 'License Number: ',
          value: 'ST XX EP XXXX',
        },
      ],
      features: [
        {
          key: 'Added Date',
          value: '10/01/24',
        },
      ],
    },
  ];
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {data?.map((item: any, index: number) => (
          <RFQCard
            data={item}
            type="drivers_list"
            key={index}
            onView={() => {
              router.push('/app/driver-details');
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default VehiclesList;
