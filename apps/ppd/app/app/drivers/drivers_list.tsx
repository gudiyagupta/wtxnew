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
    // image:
    //   'https://s3-alpha-sig.figma.com/img/92d2/32c5/67f25b430fd7fa44b9e1a6d033ce75e3?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=WIjjCa63~ZV7VOo2i4TJUqbQEsElNZwcibm27SADZJis0yu7nXHYQTw4zMxMt6NwEndb34g-XRhd4XqH6~H~k71zXJObdIqBGjrJLjo04aP9ALRGsab-fSFnOhJQp6H8mv947vwiKTjP7mCvU~9-LyAViJi6RmHxPTmPG1lumADvKhJ8lqVknafM2Tjq3SNWMGvUfXz9Aydxj9x43ONXvsb88R8QKTAz1~WFY-rXklbOY~VxiP4FUYJEw6gMxTX~52PXpttbndY9FY~9hP2v-KRG3kZY4DcNt~8lJcwrgzvcYs9JRxTQS6TyGuK8fVwdqpRgFGlgiTgeY9Gqd5uWvg__',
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
      <div className="container rfq-container1">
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
