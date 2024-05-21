'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import toast from 'react-hot-toast';
import moment from 'moment';

const DriverList = (props: any) => {
  const router = useRouter();
  useEffect(() => {
    if (props?.error) {
      const networkError = props?.error.networkError as any;
      if (networkError?.result?.errors?.[0]?.message) {
        toast.error(networkError.result.errors[0].message);
      } else {
        toast.error('An unknown error occurred.');
      }
    }
  }, [props?.error]);

  const apiData = props?.data?.getDriversList?.data;

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    type: string;
    image: string;
    items: {
      key: string;
      value: string;
    }[];
    features: {
      key: string;
      value: string;
    }[];
  }[] = [];

  apiData?.forEach((item: any) => {
    const newItem = 
      {
      title: 'Current Vehicle Number: ',
      title_value: `${item?.assignedVehicleNumber}`,
      subtitle1: `${item?.firstName} ${item?.lastName}`,
      subtitle2: 'Driver Phone: ',
      subtitle2_value: `${item?.mobileNumber}`,
      type: `${item?.status ==='active' ? 'Assigned' : 'Free'}`,
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
      items: [
        {
          key: 'Email: ',
          value: `${item?.email}`,
        },
        {
          key: 'License Number: ',
          value: `${item?.licenseNumber}`,
        },
      ],
      features: [
        {
          key: 'Added Date',
          value: `${moment(item?.createdAt).format('DD/MM/YY')}`,
        },
      ],
    };
    newArray.push(newItem);
  });

  //   {
  //     title: 'Current Vehicle Number: ',
  //     title_value: 'XX12YY5468',
  //     subtitle1: 'Driver Name',
  //     subtitle2: 'Driver Phone: ',
  //     subtitle2_value: '+1 123 456 7890',
  //     type: 'Assigned',
  //     image:
  //       'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
  //     items: [
  //       {
  //         key: 'Email: ',
  //         value: 'username@email.com',
  //       },
  //       {
  //         key: 'License Number: ',
  //         value: 'ST XX EP XXXX',
  //       },
  //     ],
  //     features: [
  //       {
  //         key: 'Added Date',
  //         value: '10/01/24',
  //       },
  //     ],
  //   },

  //   {
  //     title: 'Current Vehicle Number: ',
  //     title_value: 'XX12YY5468',
  //     subtitle1: 'Driver Name',
  //     subtitle2: 'Driver Phone: ',
  //     subtitle2_value: '+1 123 456 7890',
  //     type: 'Free',
  //     image:
  //       'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
  //     items: [
  //       {
  //         key: 'Email: ',
  //         value: 'username@email.com',
  //       },
  //       {
  //         key: 'License Number: ',
  //         value: 'ST XX EP XXXX',
  //       },
  //     ],
  //     features: [
  //       {
  //         key: 'Added Date',
  //         value: '10/01/24',
  //       },
  //     ],
  //   },

  //   {
  //     title: 'Current Vehicle Number: ',
  //     title_value: 'XX12YY5468',
  //     subtitle1: 'Driver Name',
  //     subtitle2: 'Driver Phone: ',
  //     subtitle2_value: '+1 123 456 7890',
  //     type: 'Assigned',
  //     image:
  //       'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
  //     items: [
  //       {
  //         key: 'Email: ',
  //         value: 'username@email.com',
  //       },
  //       {
  //         key: 'License Number: ',
  //         value: 'ST XX EP XXXX',
  //       },
  //     ],
  //     features: [
  //       {
  //         key: 'Added Date',
  //         value: '10/01/24',
  //       },
  //     ],
  //   },

  //   {
  //     title: 'Current Vehicle Number: ',
  //     title_value: 'XX12YY5468',
  //     subtitle1: 'Driver Name',
  //     subtitle2: 'Driver Phone: ',
  //     subtitle2_value: '+1 123 456 7890',
  //     type: 'Free',
  //     image:
  //       'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
  //     items: [
  //       {
  //         key: 'Email: ',
  //         value: 'username@email.com',
  //       },
  //       {
  //         key: 'License Number: ',
  //         value: 'ST XX EP XXXX',
  //       },
  //     ],
  //     features: [
  //       {
  //         key: 'Added Date',
  //         value: '10/01/24',
  //       },
  //     ],
  //   },
  // ];
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.map((item: any, index: number) => (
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

export default DriverList;
