'use client';
import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import RFQCard from '../../../../components/cards/rfq-card';
import { GET_ORDERS_BY_VEHICLE_ID } from 'apps/ppd/graphql/queries';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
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
    GET_ORDERS_BY_VEHICLE_ID,
    {
      variables: {
        getOrdersByVehicleId: id,
      },
    }
  );

  const apiData = orderData?.getOrdersByVehicleId?.data;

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
        {
          key: 'Driver Name: ',
          value: `${item?.deliveryAddress?.[0]?.assignedDriverName}`,
        },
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
              ? moment(
                  item?.changeLog[item?.changeLog?.length - 1]?.timestamp
                ).format('MM/DD/YYYY')
              : 'Not delivered yet',
        },
      ],
    };
    newArray.push(newItem);
  });

  return (
    <div>
      <div className="container-order">
        {newArray?.length > 0 ? (
          <Spinner show={ordersLoading}>
            {newArray?.map((item, index) => (
              <RFQCard
                data={item}
                key={index}
                type="orders"
                onView={() => {
                  window.location.href = `/app/rfq-details/applied-${item?.id}`;
                  //  GTI
                  // routerr.push(`/app/rfq-details/applied-${item?.id}`)}
                }}
              />
            ))}
          </Spinner>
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

export default Orders;
