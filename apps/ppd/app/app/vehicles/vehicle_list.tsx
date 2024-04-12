"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const VehiclesList = (props:any) => {
  const router = useRouter();
  const data = {
    title: "Vehicle Number:",
    title_value: "#xxxxxx",
    subtitle1: "Vehicle Name",
    subtitle2: "Current Driver: ",
    subtitle2_value: "Driver Name",
    image: "https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xj0lnpef9i.png",
    items:[{
      key: "Vehicle Type: ",
      value: "Flatbed Truck",
    },
    {
      key: "Capacity: ",
      value: "100 TN",
    }],
    features: [{
      key: "Added Date",
      value: "10/01/24"
    },
  ]
  }
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item) => (
          <RFQCard data={data} onDiscontinue={() => props.setOpen(true)} type="vehicle_list" key={item} onView={() => router.push('/app/vehicle-details')} />
        ))}
      </div>
    </div>
  );
};

export default VehiclesList;
