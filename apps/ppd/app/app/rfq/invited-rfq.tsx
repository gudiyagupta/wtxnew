'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import RejectInvitedRfq from '../../../components/modal/rejected-invited-rfq';
import moment from 'moment';
import { PPD_RFQ_ONGOINING_VIEW_QUOTE } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';

const InvitedRFQ = (props: any) => {
  const apiData = props?.data?.getRfqList?.list;
  const [rejectRfq, setRejectRfq] = useState(false);
  const router = useRouter();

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
      image: `${item?.attachments?.[0]?.url ?? ''}`,
      title_value: item.id,
      subtitle1: `${item.productName}`,
      subtitle2: 'RFQ Posted By: ',
      subtitle2_value: `${item?.buyerName}`,
      change_request: `${item.changeRequest?.[0]?.message ?? ''}`,
      items: [
        {
          key: 'Quantity Ordered: ',
          value: `${item.quantity} ${item.unit}`,
        },
        {
          key: 'Sent Quotation By: ',
          value: moment(item.expiryDate).format('MM/DD/YYYY'),
        },
      ],
      features: [
        // {
        //   key: 'Pickup',
        //   value: `${item.pickUpAddress?.city ?? 'City Name'}, ${
        //     item.pickUpAddress?.state ?? 'State'
        //   }`,
        // },
        // {
        //   key: 'Delivery',
        //   value: `${item?.deliveryAddress?.[0].city ?? 'City Name'}, ${
        //     item?.deliveryAddress?.[0].state ?? 'State'
        //   }`,
        // },
        {
          key: 'Expected Delivery (Days)',
          value: item?.estimateTime,
        },
        {
          key: 'Posted On',
          value: moment(item.createdAt).format('MM/DD/YYYY'),
        },
      ],
    };
    newArray.push(newItem);
  });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.length > 0 ? (
          <>
            {newArray?.map((item: any, index: number) => (
              <RFQCard
                data={item}
                key={index}
                type="invite"
                onView={() =>
                {
                  window.location.href=`/app/rfq-details/invited-${item.title_value}`
                    trackMixpanelEvent(PPD_RFQ_ONGOINING_VIEW_QUOTE,{
                                        id:item.title_value
                                       })
                }
                  // router.push(`/app/rfq-details/invited-${item.title_value}`)
                }
                onReject={() => setRejectRfq(true)}
              />
            ))}
          </>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-4">
              <i className="fa fa-warning me-2" />
              No List Found
            </h3>
          </div>
        )}

        {rejectRfq && <RejectInvitedRfq onClose={() => setRejectRfq(false)} />}
      </div>
    </div>
  );
};

export default InvitedRFQ;
