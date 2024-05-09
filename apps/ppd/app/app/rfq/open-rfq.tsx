'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import moment from 'moment';

const OpenRFQ = (props: any) => {
  const router = useRouter();
  const apiData = props?.data?.getRfqList?.list;
  // const data = {
  //   title: 'RFQ ID:',
  //   title_value: '#xxxxxx',
  //   subtitle1: 'Product Name',
  //   subtitle2: 'Quantity Ordered: ',
  //   subtitle2_value: '1000Units',
  //   // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
  //   items: [
  //     {
  //       key: 'RFQ Posted By: ',
  //       value: 'User Name',
  //     },
  //     {
  //       key: 'Send Quotation By: ',
  //       value: '8/02/24',
  //     },
  //   ],
  //   features: [
  //     {
  //       key: 'Current Bids',
  //       value: '29',
  //     },
  //     {
  //       key: 'Pickup',
  //       value: 'City Name, State',
  //     },
  //     {
  //       key: 'Delivery',
  //       value: 'City Name, State',
  //     },
  //     {
  //       key: 'Expected Delivery',
  //       value: '8/02/24',
  //     },
  //     {
  //       key: 'Posted On',
  //       value: '8/02/24',
  //     },
  //   ],
  // };

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    items: { key: string; value: string }[];
    features: { key: string; value: any }[];
  }[] = [];

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'RFQ ID:',
      image: `${item.productImage ?? ''}`,
      title_value: `${item.id}`,
      subtitle1: `${item.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item.quantity} Units`,
      items: [
        {
          key: 'RFQ Posted By: ',
          value: 'User Name', // You can replace 'User Name' with actual data if available
        },
        {
          key: 'Send Quotation By: ',
          value: moment(item.expiryDate).format('DD/MM/YYYY'), // You can replace '8/02/24' with actual data if available
        },
      ],
      features: [
        {
          key: 'Current Bids',
          value: item?.currentBids?.toString(),
        },
        {
          key: 'Pickup',
          // value: `${
          //   item?.pickUpAddress === null
          //     ? 'City Name, State'
          //     : `${(item?.pickUpAddress?.city, item?.pickUpAddress?.state)}`
          // }`,
          value: `${item.pickUpAddress?.city ?? 'City Name'}, ${
            item.pickUpAddress?.state ?? 'State'
          }`,
        },
        {
          key: 'Delivery',
          // value: `${
          //   item?.deliveryAddress === null
          //     ? 'City Name, State'
          //     : `${(item?.deliveryAddress?.city, item?.deliveryAddress?.state)}`
          // }`,
          value: `${item?.deliveryAddress?.[0].city ?? 'City Name'}, ${
            item?.deliveryAddress?.[0].state ?? 'State'
          }`,
        },
        {
          key: 'Expected Delivery',
          value: moment(item.estimateTime).format('DD/MM/YYYY'), // You can replace '8/02/24' with actual data if available
        },
        {
          key: 'Posted On',
          value: moment(item.createdAt).format('DD/MM/YYYY'), // You can replace '8/02/24' with actual data if available
        },
      ],
    };
    newArray.push(newItem);
  });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.map((item: any, index: number) => (
          <RFQCard
            data={item}
            type="open"
            key={index}
            onView={() => router.push('/app/rfq-details/open-rfq')}
          />
        ))}

        {/* {data?.map((item: any, index: number) => (
          <RFQCard
            data={item}
            type="open"
            key={index}
            onView={() => router.push('/app/rfq-details/open-rfq')}
          />
        ))} */}
      </div>
    </div>
  );
};

export default OpenRFQ;
