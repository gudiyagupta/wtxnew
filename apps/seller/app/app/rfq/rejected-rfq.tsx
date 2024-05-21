'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { GET_REJECTED_RFQ_LIST } from '../../../graphql/queries/rfq';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

const RejectedRfq = ({ formData }: any) => {
  const router = useRouter();

  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);

  let filter: object = {};
  if (formData.sortBy !== '') {
    filter = {
      sortBy: formData.sortBy,
    };
  }

  const { data, loading } = useQuery(GET_REJECTED_RFQ_LIST, {
    variables: {
      filter: filter,
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getRejectedRFQList?.data;
      console.log(res, "response of rejected list")
      const updatedArray = res?.map((item: any) => ({
        id: `${item.id}`,
        title: 'RFQ ID:',
        image: `${item.productImage ?? ''}`,
        title_value: `${item.id}`,
        btn_value: `${item.status}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} ${item.unit}`,
        subtitle3: 'Amount:',
        // static data
        subtitle3_value: '$100.00',
        items: [
          {
            key: 'RFQ Posted By: ',
            value: `${
              item.buyerData?.name
                ? item.buyerData?.name
                : item?.buyerName
                ? item?.buyerName
                : 'N/A'
            }`,
          },
          {
            key: 'Send Quotation by: ',
            // static data
            value: 'dd/mm/yyyy',
          },
        ],
        features: [
          {
            key: 'Expected Ready for pick up',
            value: item?.estimateTime ? `${item.estimateTime} days` : "N/A"
          },
          {
            key: 'RFQ Posted On',
            value: moment(item.createdAt).format('DD/MM/YYYY'),
          },
          {
            key: 'RFQ Accepted On',
            // static data
            value: 'DD/MM/YYYY',
          },
        ],
      }));
      setNewArray(updatedArray);
      showSpinner(false);
    }
  }, [data, loading]);

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="rejected-rfq"
                  key={item}
                  index={index}
                  onSendQuote={() =>
                    router.push(`/app/rejected-rfq-view-quote/${item.id}`)
                  }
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
        </Spinner>
      </div>
    </div>
  );
};

export default RejectedRfq;
