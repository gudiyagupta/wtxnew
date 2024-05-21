'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import RejectInvitedRfq from '../../../components/modal/rejected-invited-rfq';
import moment from 'moment';
import toast from 'react-hot-toast';

const InvitedRFQ = (props: any) => {
  const apiData = props?.data?.getRfqList?.list;
  const [rejectRfq, setRejectRfq] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (props.error) {
      toast.error(props?.error?.networkError?.result?.errors?.[0]?.message);
    } else if (props.selctedTabIndex === '1') {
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
    items: { key: string; value: string }[];
    features: { key: string; value: any }[];
  }[] = [];

  apiData?.forEach((item: any, index: number) => {
    const newItem = {
      title: 'RFQ ID:',
      image: `${item.productImage ?? ''}`,
      title_value: `${item.id}`,
      subtitle1: `${item.productName}`,
      subtitle2: 'RFQ Posted By: ',
      subtitle2_value: `${item?.buyerName}`,
      change_request: `${item.changeRequest?.[0]?.message ?? ''}`,
      items: [
        {
          key: 'Quantity Ordered: ',
          value: `${item.quantity} Units`,
        },
        {
          key: 'Send Quotation By: ',
          value: moment(item.expiryDate).format('DD/MM/YYYY'),
        },
      ],
      features: [
        {
          key: 'Pickup',
          value: `${item.pickUpAddress?.city ?? 'City Name'}, ${
            item.pickUpAddress?.state ?? 'State'
          }`,
        },
        {
          key: 'Delivery',
          value: `${item?.deliveryAddress?.[0].city ?? 'City Name'}, ${
            item?.deliveryAddress?.[0].state ?? 'State'
          }`,
        },
        {
          key: 'Expected Delivery',
          value: moment(item.estimateTime).format('DD/MM/YYYY'),
        },
        {
          key: 'Posted On',
          value: moment(item.createdAt).format('DD/MM/YYYY'),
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
            key={index}
            type="invite"
            onView={() =>
              router.push(`/app/rfq-details/invited-${item.title_value}`)
            }
            onReject={() => setRejectRfq(true)}
          />
        ))}
        {rejectRfq && <RejectInvitedRfq onClose={() => setRejectRfq(false)} />}
      </div>
    </div>
  );
};

export default InvitedRFQ;
