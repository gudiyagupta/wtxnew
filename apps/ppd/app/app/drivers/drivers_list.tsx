'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import moment from 'moment';

const DriverList = (props: any) => {
  const router = useRouter();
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

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'Current Vehicle Number: ',
      title_value: `${item?.assignedVehicleNumber ? item?.assignedVehicleNumber : "Vehicle not assigned"}`,
      subtitle1: `${item?.firstName} ${item?.lastName}`,
      subtitle2: 'Driver Phone: ',
      subtitle2_value: `${item?.phone}`,
      type: `${item?.assignedVehicleNumber ? 'Assigned' : 'Free'}`,
      id: item?.id,
      image:
        item.profilePhoto !== null
          ? item.profilePhoto.map((item: any) => item)
          : 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg',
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

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.length > 0 ? (
          <>
            {newArray?.map((item: any, index: number) => (
              <RFQCard
                data={item}
                type="drivers_list"
                key={index}
                onView={() => {
                  router.push(`/app/driver-details/${item?.id}`);
                }}
              />
            ))}
          </>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-4">
              <i className="fa fa-warning me-2" />
              No List Found
            </h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverList;
