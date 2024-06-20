'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';

const CancelledRFQ = (props: any) => {
  const router = useRouter();
  const [data, setData] = useState([]);
  const [detail, setDetail] = useState([]);
  const [open, setOpen] = useState(false);
  const { CancelledFilter } = props;
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: CancelledFilter,
    },
  });
  const handleDetail = (id: any) => {
    setOpen(true);
    const FilterReason = RaisedData?.searchRFQ?.items?.filter(
      (item: any) => item?.id === id
    );
    setDetail(FilterReason);
  };
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getCancelledList = () => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: `# ${item?.id}`,
        subtitle1:
          item?.stage === 'PO_Received'
            ? item?.quote?.productName
            : item?.productName,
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
                key: 'Sourcing Quantity: ',
                value: `${item?.quantity} ${item?.unit}`,
                index: 0,
              },
              {
                key: 'Seller Name: ',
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
                key: 'Overall Estimated Amount: ',
                value: Math.round(item?.productUnitPrice * item?.quantity),
                index: 1,
              },
            ],
        actions: [
          {
            type: 'outlined',
            name: 'View Details',
            handler: () => {
              handleDetail(item?.id);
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
    getCancelledList();
  }, [RaisedProduct, CancelledFilter]);

  return (
    <Spinner show={loading}>
      <div>
        <div className="container rfq-container1 p-0 m-0">
          {data?.length !== 0 ? (
            data?.map((item) => (
              <RFQCard
                data={item}
                type="open"
                key={item}
                onView={() => router.push('/app/rfq-details/open-rfq')}
              />
            ))
          ) : (
            <div className="d-flex align-items-center justify-content-center py-10">
              <p className="f-16">No Data To Display</p>
            </div>
          )}
        </div>
        {open && <ViewDetailsModal detail={detail} setOpen={setOpen} />}
      </div>
    </Spinner>
  );
};

export default CancelledRFQ;
