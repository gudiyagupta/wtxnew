'use client';
import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import RFQCard from '../../../components/cards/rfq-card';
import moment from 'moment';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const VehiclesList = (props: any) => {
  const router = useRouter();
  const apiData = props?.data?.getAllVehiclesList?.data;
  const { id } = useParams();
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
    const vehicleImage =
      item?.vehicleImages?.length > 0 && item?.vehicleImages[0]?.url !== 'null'
        ? item.vehicleImages[0].url
        : 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';

    const newItem = {
      title: 'Vehicle Number:',
      title_value: `${item?.vehicleNumber}`,
      subtitle1: `${item?.vehicleType}`,
      subtitle2: 'Current Driver: ',
      subtitle2_value: `${item?.driverName || 'Driver not assigned'}`,
      image: vehicleImage,
      id: item?.id,
      items: [
        {
          key: 'Added Date',
          value: `${moment(item?.createdAt).format('MM/DD/YYYY')}`,
        },
      ],
      type: `${
        item?.status === 'InActive'
          ? 'InActive'
          : item?.assignedDriverId === '' || item?.assignedDriverId === null
          ? 'Free'
          : 'Assigned'
      }`,
    };
    newArray.push(newItem);
  });

  useEffect(() => {
    if (apiData) {
      const data = JSON.stringify(apiData);
      localStorage.setItem('vehicleList', data);
    } else {
      localStorage.setItem('vehicleList', JSON.stringify([]));
    }
  }, [apiData]);

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.length > 0 ? (
          <>
            {newArray?.map((item: any, index: number) => (
              <motion.div
                key={index}
                custom={index}
                variants={cardExitVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
                layoutId={item?.id}
                style={{ willChange: 'transform, opacity' }}
              >
                <RFQCard
                  data={item}
                  onDiscontinue={() =>
                    props.setOpen({
                      open: true,
                      title:
                        item?.type === 'InActive'
                          ? 'Continue Vehicle'
                          : 'Discontinue Vehicle',
                      msg: `Are you sure you want to ${
                        item?.type === 'InActive' ? 'continue' : 'discontinue'
                      } this vehicle?`,
                      type:
                        item?.type === 'InActive' ? 'continue' : 'discontinue',
                      id: item?.id,
                      status: item?.type,
                    })
                  }
                  type="vehicle_list"
                  onView={() => {
                    window.location.href = `/app/vehicle-details/${item.id}`;
                    // GTI
                    // routerr.push(`/app/vehicle-details/${item.id}`)}
                  }}
                />
              </motion.div>
            ))}
          </>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-4">
              <i className="fa fa-warning me-2" />
              No Result Found
            </h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehiclesList;
