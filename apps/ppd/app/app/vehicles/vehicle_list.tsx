'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { useQuery } from '@apollo/client';
import { GET_VEHICLE_LIST } from '../../../graphql/queries/index';
import moment from 'moment';
import toast from 'react-hot-toast';

const VehiclesList = (props: any) => {
  const router = useRouter();
  const { data, error } = useQuery(GET_VEHICLE_LIST, {
    variables: {
      filter: {
        vehicleType: null,
      },
    },
  });
  const apiData = data?.getAllVehiclesList?.data;

  useEffect(() => {
    if (error) {
      const networkError = error.networkError as any;
      if (networkError?.result?.errors?.[0]?.message) {
        toast.error(networkError.result.errors[0].message);
      } else {
        toast.error('An unknown error occurred.');
      }
    }
  }, [error]);

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    image: string;
    items: {
      key: string;
      value: string;
    }[];
    type: string;
  }[] = [];

  apiData?.forEach((item: any) => {
    const newItem = {
      title: 'Vehicle Number:',
      title_value: `${item?.vehicleNumber}`,
      subtitle1: `${item?.vehicleType}`,
      subtitle2: 'Current Driver: ',
      subtitle2_value: `${item?.driverName}`,
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png',
      items: [
        {
          key: 'Added Date',
          value: `${moment(item?.createdAt).format('DD/MM/YYYY')}`,
        },
      ],
      type: `${
        item?.assignedDriverId === '' || item?.assignedDriverId === null
          ? 'Free'
          : 'Assigned'
      }`,
    };
    newArray.push(newItem);
  });

  // useEffect(() => {
  //   if(apiData){
  //     const data = JSON.stringify(apiData);
  //     localStorage.setItem('vehicleList', data);
  //   }
  //   else{
  //     localStorage.setItem('vehicleList', []);
  //   }
  // }, [apiData]);

  useEffect(() => {
    if (apiData) {
      const data = JSON.stringify(apiData);
      localStorage.setItem('vehicleList', data);
    } else {
      localStorage.setItem('vehicleList', JSON.stringify([]));
    }
  }, [apiData]);

  //   {
  //     title: "Vehicle Number:",
  //     title_value: "XX12YY5468",
  //     subtitle1: "Vehicle Type",
  //     subtitle2: "Current Driver: ",
  //     subtitle2_value: "Driver Name",
  //     image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
  //     items: [
  //       {
  //         key: "Added Date",
  //         value: "10/01/24"
  //       }
  //     ],
  //     type: "Assigned"
  //   },
  //   {
  //     title: "Vehicle Number:",
  //     title_value: "XX12YY5468",
  //     subtitle1: "Vehicle Type",
  //     subtitle2: "Current Driver: ",
  //     subtitle2_value: "Driver Name",
  //     image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
  //     items: [
  //       {
  //         key: "Added Date",
  //         value: "10/01/24"
  //       }
  //     ],
  //     type: "Free"
  //   },
  //   {
  //     title: "Vehicle Number:",
  //     title_value: "XX12YY5468",
  //     subtitle1: "Vehicle Type",
  //     subtitle2: "Current Driver: ",
  //     subtitle2_value: "Driver Name",
  //     image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
  //     items: [
  //       {
  //         key: "Added Date",
  //         value: "10/01/24"
  //       }
  //     ],
  //     type: "Assigned"
  //   },
  //   {
  //     title: "Vehicle Number:",
  //     title_value: "XX12YY5468",
  //     subtitle1: "Vehicle Type",
  //     subtitle2: "Current Driver: ",
  //     subtitle2_value: "Driver Name",
  //     image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
  //     items: [
  //       {
  //         key: "Added Date",
  //         value: "10/01/24"
  //       }
  //     ],
  //     type: "Free"
  //   }
  // ];

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.map((item: any, index: number) => (
          <RFQCard
            data={item}
            onDiscontinue={() => props.setOpen(true)}
            type="vehicle_list"
            key={index}
            onView={() => router.push('/app/vehicle-details')}
          />
        ))}
      </div>
    </div>
  );
};

export default VehiclesList;
