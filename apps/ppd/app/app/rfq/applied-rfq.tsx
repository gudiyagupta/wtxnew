'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AcceptedRFQCard from '../../../components/cards/accepted-rfq-card';

const AppliedRFQ = (props: any) => {
  const router = useRouter();
  // const data = props?.data?.getRfqList?.list;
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

  // const getRandomStatus = () => {
  //   const statuses = ['Accepted', 'Approval Pending', 'In Progress'];
  //   const randomIndex = Math.floor(Math.random() * statuses.length);
  //   return statuses[randomIndex];
  // };

  // OLD DATA

  // const data = {
  //   title: "RFQ ID:",
  //   title_value: "#xxxxxx",
  //   subtitle1: "Product Name",
  //   subtitle2: "Quantity Ordered: ",
  //   subtitle2_value: "1000Units",
  //   // image: "https://s3-alpha-sig.figma.com/img/5c8d/9437/d5d6944f4cbe3b5273c89918d6d778a2?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=mqSQKWyELblQFItsyGpmJUFUf2EVDjaEPAbwvVmcKpQfjXO4-YELYJga296MOb9BphF-3-kPJMqtZna-dF1A7T8gp4XNmF8QMSMXys3Pu1rn6PIzivV6nkSh1FQw38BqsUCd-PyMEaoXmLDg9FUJSsk1L~cyZmugWope8tpAaeuEUoWXD0aTZwtOQY2AdYlBifFWCrXchEwyCv31xtAnRcbAlJlJcTVktPr1YswxW29Fz7Si1qNvb12FRij2fFmJa0jQlG3X4nXoQ~Td9qUif4hSMRDWn2TNQAL1LJZXAY-3IusgPnOfgSTttgoe6oEkkHj~cCoS4xYPpe3N12QL5w__",
  //   items:[{
  //     key: "RFQ Posted By: ",
  //     value: "User Name",
  //   },
  //   {
  //     key: "Quotation Amount: ",
  //     value: "$44,002",
  //   }],
  //   features: [
  //   {
  //     key: "Current Status",
  //     value: getRandomStatus(),
  //   },
  //   {
  //     key: "Proposed Delivery",
  //     value: "8/02/24"
  //   },
  //   {
  //     key: "Posted On",
  //     value: "8/02/24"
  //   },
  // ]
  // }

  // const dataItems = [...new Array(10)].map((_, index) => ({
  //   ...generateRandomData(),
  //   key: index,
  // }));

  const data = [
    {
      title: 'PO ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Dragon Fruit Fresh',
      subtitle2: 'Sourcing Quantity: ',
      subtitle2_value: '2 tons',
      subtitle3: 'Posted On: ',
      subtitle3_value: 'MM/DD/YYYY HH:MM',
      subtitle4: 'Seller Name: ',
      subtitle4_value: 'Rush Farms',
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: '$75',
    },
    {
      title: 'PO ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh red onion price',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '13 units',
      subtitle3: 'Posted On: ',
      subtitle3_value: 'MM/DD/YYYY HH:MM',
      subtitle4: 'Seller Name: ',
      subtitle4_value: 'Amber Farms',
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: '$200',
    },

    {
      title: 'PO ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Dragon Fruit Fresh',
      subtitle2: 'Sourcing Quantity: ',
      subtitle2_value: '2 tons',
      subtitle3: 'Posted On: ',
      subtitle3_value: 'MM/DD/YYYY HH:MM',
      subtitle4: 'Seller Name: ',
      subtitle4_value: 'Rush Farms',
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: '$75',
    },

    {
      title: 'PO ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Fresh red onion price',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '13 units',
      subtitle3: 'Posted On: ',
      subtitle3_value: 'MM/DD/YYYY HH:MM',
      subtitle4: 'Seller Name: ',
      subtitle4_value: 'Amber Farms',
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: '$200',
    },
  ];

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
        {data?.map((item: any, index: number) => (
          <AcceptedRFQCard
            data={item}
            index={index}
            key={index}
            type="applied"
            onViewQuote={() => router.push('/app/rfq/view-quote')}
            onViewRaiseRFQ={() => router.push('/app/rfq/raise-rfq')}
            cancel={true}
            onView={() => router.push(`/app/rfq-details/applied`)}
            options={options}
            selctedTabIndex={selctedTabIndex}
          />
        ))}
      </div>
    </div>
  );
};

export default AppliedRFQ;
