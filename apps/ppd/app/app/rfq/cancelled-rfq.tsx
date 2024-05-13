'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../components/cards/rfq-card';
import ViewCancelReason from '../../../components/modal/view-cancel-reason';

const CancelledRFQ = (props: any) => {
  const router = useRouter();
  const [viewReason, setViewReason] = useState(false);
  const data = props?.data?.getRfqList?.list;
  // const data = {
  //   title: 'RFQ ID:',
  //   title_value: '#xxxxxx',
  //   subtitle1: 'Product Name',
  //   subtitle2: 'RFQ Posted By: ',
  //   subtitle2_value: 'User Name',
  //   // image: "https://s3-alpha-sig.figma.com/img/3181/5860/d90ae6129975fa99c11f3b25587be769?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=N16ukgN09ePfbZ3cEQyUBZwxmkxrsvRb9LC25zcrwsdffvGB7bbp1mIp7oUro36m4Tvw-Kr6gpGXgWasQyVlJPIMH3~gfGcQzGFZInJ6xugESRiNPNAHdcR8aAtE8FD~WoR6nadpR0s2gsqMkGSyDKnVqFlOLprVPqHxQxgi7odISXxvnVcpYhJtv9lk6QwA2RX5MmL4zp42ucZ6w3R~NLtlaKm3Eob8pdUDHS7YS~CghFKl4eAvyJ4Vmz6GSyF1xWULJ59bdx-Zh15t-J~Eb1FBKTe03Dhj1tbfykosAIFclHpVt4dAT72Fenlx4v7OGjO-mmoVW6AR1TYFec-B0g__",
  //   items: [
  //     {
  //       key: 'Cancelled By: ',
  //       value: 'User Name',
  //     },
  //     {
  //       key: 'Reason to Cancel: ',
  //       value: 'Lorem ipsum dolor sit amet consectetur.',
  //     },
  //   ],
  //   features: [
  //     {
  //       key: 'Cancelled On',
  //       value: '8/02/24',
  //     },
  //   ],
  // };
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {/* {[...new Array(10)]?.map((item) => (
          <RFQCard
            onCancel={() => setViewReason(true)}
            data={data}
            key={item}
            type="cancel"
            onView={() => router.push(`/app/rfq-details/cancel`)}
          />
        ))} */}
        {data?.map((item: any, index: number) => (
          <RFQCard
            onCancel={() => setViewReason(true)}
            data={item}
            key={index}
            type="cancel"
            onView={() => router.push(`/app/rfq-details/cancel`)}
          />
        ))}
      </div>
      {viewReason && <ViewCancelReason onClose={() => setViewReason(false)} />}
    </div>
  );
};

export default CancelledRFQ;
