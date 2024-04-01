"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const VehiclesList = (props:any) => {
  const router = useRouter();
  const data = {
    title: "Vehicle Number",
    title_value: "#xxxxxx",
    subtitle1: "Vehicle Name",
    subtitle2: "Current Driver: ",
    subtitle2_value: "Driver Name",
    // image: "https://s3-alpha-sig.figma.com/img/ce08/fc2e/f8d99c13510c69a782152321b263cb3d?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=dL9TqjpgJhvs6dKxpmjdOmSrfcOnNEc26QMd94xPQQqZQkedLMF~F1siJ0qFNEDM7n5wOz596yVCZl4KhCLa2r6X4L4RdPBzG2D7h~xn4bwMIEcjLMmPsAFryHYVNyQtSboxwqbBEMPDVLhUUPke~AG1sbsSWlHA7BQIOWIe15WPDPJvEo8XiVsTViFIx-5TMGHwDg0IWgZCT~3XBQoPGWQRs35lTpsxNKK64nGf0PaQTzpD5gEGQVYFg~9R6L2AT3jJ9rhHIjYwRlDTU1kRMCrhvI4ikp1sBKlU-bJ-ikzBx3xxNefLTdXWvMUFHd2W2MEr~4GB~UObMulDfTc7Zg__",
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
      <div className="container rfq-container1">
        {[...new Array(10)]?.map((item) => (
          <RFQCard data={data} onDiscontinue={() => props.setOpen(true)} type="vehicle_list" key={item} onView={() => router.push('/app/vehicle-details')} />
        ))}
      </div>
    </div>
  );
};

export default VehiclesList;
