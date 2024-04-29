'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card-1';

const OngoingRFQ = () => {
  const router = useRouter();
  const data = [
    {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'Sourcing Quantity: ',
          value: '2 tons',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Cancel RFQ',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/ongoing');
          },
        },
      ],
      labels: [
        {
          name: 'Open RFQ',
          type: 'basic',
        },
        {
          name: 'Seller',
          type: 'basic',
        },
        {
          name: 'Active',
          type: 'success',
        },
      ],
    },
    {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh Red Onion Price',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
      items: [
        {
          key: 'Quantity Ordered: ',
          value: '13 Units',
          index: 0,
        },
        {
          key: 'Amount: ',
          value: '$4550',
          index: 0,
        },
        {
          key: 'Sent to: ',
          value: 'Amber Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'RFQ Expiry Date: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
      ],
      labels: [
        {
          name: 'Invited RFQ',
          type: 'basic',
        },
        {
          name: 'Seller',
          type: 'basic',
        },
        {
          name: 'Active',
          type: 'success',
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Message',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'Cancel RFQ',
          handler: () => {
            router.push('/app/rfq/view-details/ongoing');
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            //
          },
        },
      ],
    },
    {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh Mangos',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
      items: [
        {
          key: 'Quantity Ordered: ',
          value: '13 Units',
          index: 0,
        },
        {
          key: 'Amount: ',
          value: '$4550',
          index: 0,
        },
        {
          key: 'Sent to: ',
          value: 'Amber Farms',
          index: 0,
        },
        {
          key: 'Posted on: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
        {
          key: 'RFQ Expiry Date: ',
          value: 'MM/DD/YYYY HH:MM',
          index: 1,
        },
      ],
      labels: [
        {
          name: 'Invited RFQ',
          type: 'basic',
        },
        {
          name: 'Seller',
          type: 'basic',
        },
        {
          name: 'Expired',
          type: 'error',
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'Raise Again',
          handler: () => {
            //
          },
        },
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            router.push('/app/rfq/view-details/ongoing');
          },
        },
      ],
    },
  ];
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {data?.map((item) => (
          <RFQCard
            data={item}
            type="open"
            key={item}
            onView={() => router.push('/app/rfq-details/open-rfq')}
          />
        ))}
      </div>
    </div>
  );
};

export default OngoingRFQ;
