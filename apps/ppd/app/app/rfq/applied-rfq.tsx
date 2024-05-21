'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AcceptedRFQCard from '../../../components/cards/accepted-rfq-card';
import moment from 'moment';
import toast from 'react-hot-toast';

const AppliedRFQ = (props: any) => {
  const router = useRouter();
  const apiData = props?.data?.getRfqList?.list;

  useEffect(() => {
    if (props.error) {
      toast.error(props?.error?.networkError?.result?.errors?.[0]?.message);
    } else if (props.selctedTabIndex === '2') {
      toast.success(props?.data?.getRfqList?.message);
    } else {
      return;
    }
  }, []);

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    subtitle3: string;
    subtitle3_value: string;
    subtitle4: string;
    subtitle4_value: string;
    subtitle5: string;
    subtitle5_value: string;
  }[] = [];

  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [options, setOptions] = useState([
    {
      name: 'Accepted',
      status: false,
    },
    {
      name: 'Logistics',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('AppliedRFQTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex =
      window.localStorage.getItem('AppliedRFQTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'PO ID:',
      title_value: `${item?.poId}`,
      subtitle1: `${item?.productName}`,
      subtitle2: 'Sourcing Quantity: ',
      subtitle2_value: `${item?.quantity} tons`,
      subtitle3: 'Posted On: ',
      subtitle3_value: `${moment(item?.createdAt).format('MM/DD/YYYY HH:MM')}`,
      subtitle4: 'Seller Name: ',
      subtitle4_value: `${item?.sellerName}`,
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: `$${item?.expectedPrice}`,
    };
    newArray.push(newItem);
  });
  //   {
  //     title: 'PO ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Dragon Fruit Fresh',
  //     subtitle2: 'Sourcing Quantity: ',
  //     subtitle2_value: '2 tons',
  //     subtitle3: 'Posted On: ',
  //     subtitle3_value: 'MM/DD/YYYY HH:MM',
  //     subtitle4: 'Seller Name: ',
  //     subtitle4_value: 'Rush Farms',
  //     subtitle5: 'Overall Estimated Amount: ',
  //     subtitle5_value: '$75',
  //   },
  //   {
  //     title: 'PO ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Fresh red onion price',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '13 units',
  //     subtitle3: 'Posted On: ',
  //     subtitle3_value: 'MM/DD/YYYY HH:MM',
  //     subtitle4: 'Seller Name: ',
  //     subtitle4_value: 'Amber Farms',
  //     subtitle5: 'Overall Estimated Amount: ',
  //     subtitle5_value: '$200',
  //   },

  //   {
  //     title: 'PO ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Dragon Fruit Fresh',
  //     subtitle2: 'Sourcing Quantity: ',
  //     subtitle2_value: '2 tons',
  //     subtitle3: 'Posted On: ',
  //     subtitle3_value: 'MM/DD/YYYY HH:MM',
  //     subtitle4: 'Seller Name: ',
  //     subtitle4_value: 'Rush Farms',
  //     subtitle5: 'Overall Estimated Amount: ',
  //     subtitle5_value: '$75',
  //   },

  //   {
  //     title: 'PO ID:',
  //     title_value: '#xxxxxx',
  //     subtitle1: 'Fresh red onion price',
  //     subtitle2: 'Quantity Ordered: ',
  //     subtitle2_value: '13 units',
  //     subtitle3: 'Posted On: ',
  //     subtitle3_value: 'MM/DD/YYYY HH:MM',
  //     subtitle4: 'Seller Name: ',
  //     subtitle4_value: 'Amber Farms',
  //     subtitle5: 'Overall Estimated Amount: ',
  //     subtitle5_value: '$200',
  //   },
  // ];

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <div>
          <ul className="nav nav-tabs applied-tab">
            {options.map((item: any, index: number) => (
              <li className="nav-item" key={index}>
                <a
                  className={`nav-link ${
                    (item?.status || selctedTabIndex === index.toString()) &&
                    'active'
                  }`}
                  aria-current="page"
                  onClick={() => updateOptions(index)}
                >
                  {item?.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {newArray?.map((item: any, index: number) => (
          <AcceptedRFQCard
            data={item}
            index={index}
            key={index}
            type="applied"
            onViewQuote={() => router.push('/app/rfq/view-quote')}
            onViewRaiseRFQ={() => router.push('/app/rfq/raise-rfq')}
            cancel={true}
            onView={() => router.push(`/app/rfq-details/applied-0`)}
            options={options}
            selctedTabIndex={selctedTabIndex}
          />
        ))}
      </div>
    </div>
  );
};

export default AppliedRFQ;
