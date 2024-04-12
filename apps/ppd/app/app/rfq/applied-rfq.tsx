'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';

const AppliedRFQ = () => {
  const router = useRouter();

  const getRandomStatus = () => {
    const statuses = ['Accepted', 'Approval Pending', 'In Progress'];
    const randomIndex = Math.floor(Math.random() * statuses.length);
    return statuses[randomIndex];
  };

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

  const generateRandomData = () => {
    return {
      title: 'RFQ ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      items: [
        {
          key: 'RFQ Applied By: ',
          value: 'User Name',
        },
        {
          key: 'Quotation Amount: ',
          value: '$44,002',
        },
      ],
      features: [
        {
          key: 'Current Status',
          value: getRandomStatus(),
        },
        {
          key: 'Proposed Delivery',
          value: '8/02/24',
        },
        {
          key: 'Posted On',
          value: '8/02/24',
        },
      ],
    };
  };

  const dataItems = [...new Array(10)].map((_, index) => ({
    ...generateRandomData(),
    key: index,
  }));

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {dataItems.map((item) => (
          <RFQCard
            data={item}
            key={item}
            type="applied"
            onViewQuote={() => router.push("/app/rfq/view-quote")}
            cancel={true}
            onView={() => router.push(`/app/rfq-details/applied`)}
          />
        ))}
      </div>
    </div>
  );
};

export default AppliedRFQ;
