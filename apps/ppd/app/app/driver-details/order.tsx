'use client';
import RFQCard from 'apps/ppd/components/cards/rfq-card';
import { useRouter } from 'next/navigation';
import React from 'react';

const Orders = () => {
  const router = useRouter();
  const data = [
    {
      title: 'Order ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      type: 'Assigned',
      // image:
      //   'https://s3-alpha-sig.figma.com/img/fca1/ce2a/c8bb4d254f190178347899e8bb7639db?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=IDHWkHYFIQghdC942xxym69fQkW7-asrhgIbRX7c8VLK9CnNxpxx8-aeaJwNhjSrIrOWj~XAD6cy11kyJfgtuz6No-NA~Yu3SuUhmp6gHB9cBsCXMN610LJK0gjgg9REJmroG-CamCmvTkNocMugtr8Mkso3WIAqb-HLzw2zEmqcP6r54-dou7UKuf-rfcyOGTC3yIV71b7N1kE7rrSYCjHxzeQ~-wkKyGC9LSMVS0W7UxS3-NUlJ~MyLjOE7vwE5Ooo3wMVsyPM5rSqYjz~g8kv2WxwakxgleUP-MqryxNL0kL~Q3orcbCwOg96U14Ho6GCN7qJF8pVLdFXp-vQJg__',
      items: [
        {
          key: 'Seller Name: ',
          value: 'Name of the seller',
        },
        {
          key: 'Driver Name: ',
          value: 'Joshua Smith',
        },
      ],
      features: [
        {
          key: 'Order Amount',
          value: '$400.59',
        },
        {
          key: 'Pickup',
          value: 'City Name, State',
        },
        {
          key: 'Delivery',
          value: 'City Name, State',
        },
        {
          key: 'Delivery Date',
          value: '08/02/2024',
        },
      ],
    },

    {
      title: 'Order ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      type: 'Delivered',
      // image:
      //   'https://s3-alpha-sig.figma.com/img/fca1/ce2a/c8bb4d254f190178347899e8bb7639db?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=IDHWkHYFIQghdC942xxym69fQkW7-asrhgIbRX7c8VLK9CnNxpxx8-aeaJwNhjSrIrOWj~XAD6cy11kyJfgtuz6No-NA~Yu3SuUhmp6gHB9cBsCXMN610LJK0gjgg9REJmroG-CamCmvTkNocMugtr8Mkso3WIAqb-HLzw2zEmqcP6r54-dou7UKuf-rfcyOGTC3yIV71b7N1kE7rrSYCjHxzeQ~-wkKyGC9LSMVS0W7UxS3-NUlJ~MyLjOE7vwE5Ooo3wMVsyPM5rSqYjz~g8kv2WxwakxgleUP-MqryxNL0kL~Q3orcbCwOg96U14Ho6GCN7qJF8pVLdFXp-vQJg__',
      items: [
        {
          key: 'Seller Name: ',
          value: 'Name of the seller',
        },
        {
          key: 'Driver Name: ',
          value: 'Joshua Smith',
        },
      ],
      features: [
        {
          key: 'Order Amount',
          value: '$400.59',
        },
        {
          key: 'Pickup',
          value: 'City Name, State',
        },
        {
          key: 'Delivery',
          value: 'City Name, State',
        },
        {
          key: 'Delivery Date',
          value: '08/02/2024',
        },
      ],
    },
  ];
  return (
    <div>
      {data?.map((item: any, index: number) => (
        <RFQCard
          data={item}
          type="orders"
          key={index}
          index={index}
          onView={() => router.push('/app/rfq-details/applied')}
        />
      ))}
    </div>
  );
};

export default Orders;
