"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const VehiclesList = (props:any) => {
  const router = useRouter();
  const data = [
    {
      title: "Vehicle Number:",
      title_value: "XX12YY5468",
      subtitle1: "Vehicle Type",
      subtitle2: "Current Driver: ",
      subtitle2_value: "Driver Name",
      image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
      items: [
        {
          key: "Added Date",
          value: "10/01/24"
        }
      ],
      type: "Assigned"
    },
    {
      title: "Vehicle Number:",
      title_value: "XX12YY5468",
      subtitle1: "Vehicle Type",
      subtitle2: "Current Driver: ",
      subtitle2_value: "Driver Name",
      image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
      items: [
        {
          key: "Added Date",
          value: "10/01/24"
        }
      ],
      type: "Free"
    },
    {
      title: "Vehicle Number:",
      title_value: "XX12YY5468",
      subtitle1: "Vehicle Type",
      subtitle2: "Current Driver: ",
      subtitle2_value: "Driver Name",
      image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
      items: [
        {
          key: "Added Date",
          value: "10/01/24"
        }
      ],
      type: "Assigned"
    },
    {
      title: "Vehicle Number:",
      title_value: "XX12YY5468",
      subtitle1: "Vehicle Type",
      subtitle2: "Current Driver: ",
      subtitle2_value: "Driver Name",
      image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
      items: [
        {
          key: "Added Date",
          value: "10/01/24"
        }
      ],
      type: "Free"
    }
  ];
  
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {data.map((item: any, index: number) => (
          <RFQCard data={item} onDiscontinue={() => props.setOpen(true)} type="vehicle_list" key={index} onView={() => router.push('/app/vehicle-details')} />
        ))}
      </div>
    </div>
  );
};

export default VehiclesList;
