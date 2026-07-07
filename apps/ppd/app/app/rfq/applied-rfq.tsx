'use client';
import React, { useEffect, useState } from 'react';

import { formatDate } from 'apps/ppd/utils';
import AcceptedRFQCard from '../../../components/cards/accepted-rfq-card';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_RFQ_ACCEPTED_VIEW_DETAIL } from 'apps/ppd/constants/mix_panel_constant';
import { formatUnit } from '@wtx/helper';
import { motion } from 'framer-motion';
import { cardExitVariants } from 'apps/ppd/utils/motionVariants';

const AppliedRFQ = (props: any) => {
  const apiData = props?.data?.hits?.hits;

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
    // {
    //   name: 'Logistics',
    //   status: false,
    // },
  ]);

  useEffect(() => {
    const getTabIndex =
      window.localStorage.getItem('AppliedRFQTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  apiData?.forEach((item: any, index: number) => {
    const newItem: any = {
      title: 'PO ID: ',
      title_value: item?._source?.ppdPoId,
      subtitle1: `${item?._source?.productName}`,
      subtitle2: 'Sourcing Quantity: ',
      subtitle2_value: `${item?._source?.quantity} ${formatUnit(item?._source?.unit)}`,
      subtitle3: 'Posted On: ',
      subtitle3_value: `${formatDate(item?._source?.createdAt)}`,
      subtitle4: 'Accepted On: ',
      subtitle4_value: `${formatDate(item?._source?.updatedAt)}`,
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: `$${item?._source?.expectedPrice}`,
      id: item?._source?.id,
      // isLoagistic: item?._source?.isLogisticAssign,
      // canApplyForLogistic: item?._source?.canApplyForLogistic,
      buyerId: item?._source?.buyerId,
      buyerName: item?._source?.buyerName,
      buyerImage: '',
    };
    newArray.push(newItem);
  });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {newArray?.length > 0 ? (
          <>
            {newArray?.map((item: any, index: number) => (
              <motion.div
                key={index}
                custom={index}
                variants={cardExitVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
                layoutId={`applied-rfq-${item?.id ?? item?.title_value ?? index}`}
                style={{ willChange: 'transform, opacity' }}
              >
                <AcceptedRFQCard
                  data={item}
                  index={index}
                  type="applied"
                  onViewQuote={() => {
                    window.location.href = '/app/rfq/view-quote';
                  }}
                  onViewRaiseRFQ={() => {
                    window.location.href = `/app/rfq/raise-rfq/${item?.title_value}`;
                  }}
                  cancel={true}
                  onView={() => {
                    window.location.href = `/app/rfq-details/applied-${item?.title_value}`;
                    trackMixpanelEvent(PPD_RFQ_ACCEPTED_VIEW_DETAIL, {
                      id: item.title_value,
                    });
                  }}
                  selctedTabIndex={selctedTabIndex}
                />
              </motion.div>
            ))}
          </>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-8">
              <i className="fa fa-warning me-2" />
              No Result Found
            </h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppliedRFQ;
