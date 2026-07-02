'use client';
import RFQCard from 'apps/ppd/components/cards/rfq-card';
import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_ORDERS_BY_DRIVER_ID } from 'apps/ppd/graphql/queries';
import moment from 'moment';
import { formatUnit } from '@wtx/helper';

const Orders = () => {
  const router = useRouter();
  const { id } = useParams();

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    type: string;
    id: string;
    image: string;
    isFilterType: boolean;
    items: {
      key: string;
      value: string;
    }[];
    features: {
      key: string;
      value: string;
    }[];
  }[] = [];

  const { data: orderData, loading: ordersLoading } = useQuery(
    GET_ORDERS_BY_DRIVER_ID,
    {
      variables: {
        getOrdersByDriverId: id,
      },
    }
  );

  const apiData = orderData?.getOrdersByDriverId?.data;

  // Utility function to truncate product name
  const truncateProductName = (name: string) => {
    const truncatedName = name?.slice(0, 25);
    return name.length < 24 ? name : `${truncatedName}...`;
  };

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'Order ID: ',
      title_value: `${item?.id}`,
      subtitle1: truncateProductName(`${item?.item?.name}`),
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.item?.quantity} ${formatUnit(item?.item?.unit)}`,
      type: item?.orderStatus === 'DELIVERED' ? 'Delivered' : 'Assigned',
      isFilterType: item?.orderStatus === 'DELIVERED' ? false : true,
      id: item?.id,
      image:
        item?.item?.image === ''
          ? 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
          : item?.item?.image,
      items: [
        {
          key: 'Seller Name: ',
          value: `${item?.seller?.businessName}`,
        },
        // {
        //   key: 'Driver Name: ',
        //   value: `${item?.deliveryAddress?.[0]?.assignedDriverName}`,
        // },
      ],
      features: [
        {
          key: 'Order Amount',
          value: `$${item?.item?.price}`,
        },
        {
          key: 'Pickup',
          value: `${item?.pickupAddress?.city}, ${item?.pickupAddress?.state}`,
        },
        {
          key: 'Delivery',
          value: `${item?.deliveryAddress?.[0]?.city}, ${item?.deliveryAddress?.[0]?.state}`,
        },
        {
          key: 'Delivery Date',
          value:
            item?.orderStatus === 'DELIVERED'
              ? moment(item?.changeLog[item?.changeLog?.length + 1]).format(
                  'MM/DD/YYYY'
                )
              : 'Inprogress',
        },
      ],
    };
    newArray.push(newItem);
  });

  return (
    <div>
      {newArray?.length > 0 ? (
        <>
          {newArray
            ?.sort((a: any, b: any) => b.isFilterType - a.isFilterType)
            ?.map((item: any, index: number) => (
              <RFQCard
                data={item}
                type="orders"
                key={index}
                index={index}
                onView={() =>
                  router.push(`/app/rfq-details/applied-${item?.id}`)
                }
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
  );
};

export default Orders;
