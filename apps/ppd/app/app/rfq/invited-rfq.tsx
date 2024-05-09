'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import RejectInvitedRfq from '../../../components/modal/rejected-invited-rfq';

const InvitedRFQ = (props: any) => {
  const data = props?.data?.getRfqList?.list;
  const [rejectRfq, setRejectRfq] = useState(false);
  const router = useRouter();
  // const data = {
  //   title: 'RFQ ID:',
  //   title_value: '#xxxxxx',
  //   subtitle1: 'Product Name',
  //   subtitle2: 'RFQ Posted By: ',
  //   subtitle2_value: 'User Name',
  //   // image: "https://s3-alpha-sig.figma.com/img/6394/06b7/de69fe37de10b775d378be5eeff4f527?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=iEGMVymXRIeF7TmqgfKwcNo3~oLXvvFLRehaQHk2p4Z72BPEWsavz9YooyOaDAD19EQhv6PMHSdtlAjwG9nsbqC5MjgbTLfZKoxoworbvB-Kvzi8BA0HzWLgGEGxSm1a~Poajf36Ac9YHA58zOQXAsI54tk43XO9Eo-jfI4FYMilc~qIoWNQTQR1RfiCA8~lL0RrIrtudcacqtp-CK5lWYN1JNptHLzPqxJ1Xs5HYrDFGlT1-z2rZ1Wl59uHreEJy0eE~mePDJaN-RcWeIqj9kQYsDdu9GHOAmUFNyyMCr2~uaVOmVX86dEFqS~vrg4xnsV8XG00j8tJ3VUtQg5adg__",
  //   items: [
  //     {
  //       key: 'Quantity Ordered: ',
  //       value: '1000Units ',
  //     },
  //     {
  //       key: 'Send Quotation On: ',
  //       value: '8/02/24',
  //     },
  //   ],
  //   features: [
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



  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
{/* MAKE A CONDITION HERE IF THE DATA HAS TYPE CHANGE REQUEST OR INVITE AND SHOW THE DATA */}
        {data?.map((item: any, index: number) => (
          <RFQCard
          data={item}
          key={index}
          type="change_request"
          onView={() => router.push('/app/rfq-details/invited')}
          onReject={() => setRejectRfq(true)}
        />
        ))}

      {/* {[...new Array(2)]?.map((item) => (
          <RFQCard
            data={data}
            key={item}
            type="change_request"
            onView={() => router.push('/app/rfq-details/invited')}
            onReject={() => setRejectRfq(true)}
          />
        ))}

        {[...new Array(3)]?.map((item) => (
          <RFQCard
            data={data}
            key={item}
            type="invite"
            onView={() => router.push('/app/rfq-details/invited')}
            onReject={() => setRejectRfq(true)}
          />
        ))} */}


        {/* {[...new Array(9)]?.map((item) => (
          <RFQCard
            data={data}
            key={item}
            type="applied_2"
            onView={() => router.push('/app/rfq-details/invited')}
          />
        ))}
        {rejectRfq && <RejectInvitedRfq onClose={() => setRejectRfq(false)}/>} */}
      </div>
    </div>
  );
};

export default InvitedRFQ;
