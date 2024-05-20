'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsCard from '../../../components/cards/rfq-card';
import { useQuery } from '@apollo/client';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

const OngoingRFQ = (props: any) => {
  const router = useRouter();
  const { viewDetails, setViewDetails } = props;
  const [data, setData] = useState([]);
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: {
        sort: 'NEW_TO_OLD',
        status: 'Ongoing_Discussion',
      },
    },
  });
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: `# ${item?.id}`,
        subtitle1: item?.productName,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item?.quantity} ${item?.unit}`,
        items: item?.openRFQ
          ? [
              {
                key: 'Sourcing Quantity: ',
                value: `${item?.quantity} ${item?.unit}`,
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: moment(item?.createdAt)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
            ]
          : [
              {
                key: 'Quantity Ordered: ',
                value: `${item?.quantity} ${item?.unit}`,
                index: 0,
              },
              {
                key: 'Amount: ',
                value: Math.round(item?.productUnitPrice * item?.quantity),
                index: 0,
              },
              {
                key: 'Sent to: ',
                value: item?.sellerName,
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: moment(item?.createdAt)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
              {
                key: 'RFQ Expiry Date: ',
                value: moment(item?.expiryDate)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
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
            name: 'View Details',
            handler: () => {
              item?.openRFQ
                ? router.push(`/app/rfq/view-details/ongoing/open/${item?.id}`)
                : router.push(
                    `/app/rfq/view-details/ongoing/invited/${item?.id}`
                  );
            },
          },
        ],
        labels: [
          {
            name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
            type: 'basic',
          },
          {
            name: 'Seller',
            type: 'basic',
          },
        ],
      };
    });
    setData(list);
  };
  useEffect(() => {
    getRaisedList();
  }, [RaisedProduct]);
  console.log('RaisedProduct', RaisedProduct);

  // const data = [
  //   {
  //     title: 'RFQ ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Product Name',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '1000Units',
  //     items: [
  //       {
  //         key: 'Sourcing Quantity: ',
  //         value: '2 tons',
  //         index: 0,
  //       },
  //       {
  //         key: 'Posted on: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //     ],
  //     actions: [
  //       {
  //         type: 'outlined',
  //         name: 'Message',
  //         handler: () => {
  //           //
  //         },
  //       },
  //       {
  //         type: 'outlined',
  //         name: 'View Details',
  //         handler: () => {
  //           setViewDetails(true);
  //         },
  //       },
  //     ],
  //     labels: [
  //       {
  //         name: 'Open RFQ',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Seller',
  //         type: 'basic',
  //       },
  //       // {
  //       //   name: 'Active',
  //       //   type: 'success',
  //       // },
  //     ],
  //   },
  //   {
  //     title: 'RFQ ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Fresh Red Onion Price',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '1000Units',
  //     // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
  //     items: [
  //       {
  //         key: 'Quantity Ordered: ',
  //         value: '13 Units',
  //         index: 0,
  //       },
  //       {
  //         key: 'Amount: ',
  //         value: '$4550',
  //         index: 0,
  //       },
  //       {
  //         key: 'Sent to: ',
  //         value: 'Amber Farms',
  //         index: 0,
  //       },
  //       {
  //         key: 'Posted on: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //       {
  //         key: 'RFQ Expiry Date: ',
  //         value: 'MM/DD/YYYY HH:MM',
  //         index: 1,
  //       },
  //     ],
  //     labels: [
  //       {
  //         name: 'Invited RFQ',
  //         type: 'basic',
  //       },
  //       {
  //         name: 'Seller',
  //         type: 'basic',
  //       },
  //       // {
  //       //   name: 'Active',
  //       //   type: 'success',
  //       // },
  //     ],
  //     actions: [
  //       {
  //         type: 'outlined',
  //         name: 'Message',
  //         handler: () => {
  //           //
  //         },
  //       },
  //       {
  //         type: 'outlined',
  //         name: 'View Details',
  //         handler: () => {
  //           router.push('/app/rfq/view-details/ongoing');
  //         },
  //       },
  //     ],
  //   },
  // ];
  const data1 = [
    {
      successText: 'Quote updated!',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-dkd5ssshyum.png',
      title: 'Quote ID: ',
      title_value: '#xxxxxx',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
      items: [
        {
          key: 'Sent By: ',
          value: 'Rush Farms',
          index: 0,
          verified: true,
        },
        {
          key: 'Product Name: ',
          value: 'Dragon Fruits Fresh',
          index: 1,
        },
        {
          key: 'Sent Date: ',
          value: 'dd/mm/yy',
          index: 1,
        },
        {
          key: 'Product Rating: ',
          value: 4,
          index: 2,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$75',
          index: 2,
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
          name: 'View Quote',
          handler: () => {
            router.push('/app/rfq/view-quotes');
          },
        },
      ],
    },
    {
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-dkd5ssshyum.png',
      title: 'Quote ID: ',
      title_value: '#xxxxxx',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      // image: "https://s3-alpha-sig.figma.com/img/ee8c/aacc/ae94b62a074a9f971a44f9917ed82436?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=qKEJJvB-g5EMoy4HfXVYMpbcdMEt8olx580D4RAq96QgQTCuuRIeJcR99YVnxhzLP3H2OR0ixKJnyfyC4wmJQ0G5QEPCFASdkFCvgbwhcUQuhCLRNGExv~iinOf~dk369zoJJQ-9Ky6QqbCHeJbMT8L8i8i7c64NBeS4GPpYqRyoFvdIM7WBQaFY4ktXPVOZsbzWsPb5Nw1BworJ9z-WlXazLQV8IRHYOHu6PgZ-VlBnGKzSmC9Qljd79VfnMHEllgFNuz1Pj~BfgcQ-rPEGgCTY0THZuhpquIX~LqZasd-Hq6QCGLcJse6De7FIZSaq2ebuDAKvlWjMXnVG7acXVA__",
      items: [
        {
          key: 'Sent By: ',
          value: 'Rush Farms',
          index: 0,
        },
        {
          key: 'Product Name: ',
          value: 'Dragon Fruits Fresh',
          index: 1,
        },
        {
          key: 'Sent Date: ',
          value: 'dd/mm/yy',
          index: 1,
        },
        {
          key: 'Product Rating: ',
          value: 4,
          index: 2,
        },
        {
          key: 'Overall Estimated Amount: ',
          value: '$75',
          index: 2,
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
          name: 'View Quote',
          handler: () => {
            router.push('/app/rfq/view-quotes');
          },
        },
      ],
    },
  ];
  return (
    <Spinner show={loading}>
      <div>
        <div className="container rfq-container1 p-0 m-0">
          {viewDetails && (
            <div className="d-flex justify-content-between detail-top-box2 border-0 ms-2 mb-n3">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container"
                onClick={() => setViewDetails(false)}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h5 className="back-button m-0">Details</h5>
              </div>
            </div>
          )}
          {!viewDetails &&
            data?.map((item) => (
              <RFQCard
                data={item}
                type="open"
                key={item}
                onView={() => router.push('/app/rfq-details/open-rfq')}
              />
            ))}
          {viewDetails &&
            data1?.map((item) => (
              <>
                <ViewDetailsCard
                  data={item}
                  type="open"
                  key={item}
                  onView={() => router.push('/app/rfq-details/open-rfq')}
                />
              </>
            ))}
        </div>
      </div>
    </Spinner>
  );
};

export default OngoingRFQ;
