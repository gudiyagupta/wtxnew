'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { GET_ACCEPTED_RFQ_LIST } from '../../../graphql/queries/rfq';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

const AcceptedRfq = (props: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const { Acceptedfilter, currentSeller } = props;

  const { data, loading } = useQuery(GET_ACCEPTED_RFQ_LIST, {
    variables: {
      filter: Acceptedfilter,
      sellerId: currentSeller,
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getAcceptedRFQList?.data;
      const updatedArray = res?.map((item: any) => ({
        id: `${item.id}`,
        title: 'RFQ ID:',
        image:
          item?.status === 'Invited'
            ? `${item.productImage}`
            : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
        title_value: `${item.id}`,
        btn_value: `${item.status}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} ${item.unit}`,
        subtitle3: 'Amount:',
        subtitle3_value: `${
          item.productUnitPrice ? ` $${(item.productUnitPrice).toFixed(2)}` : ' N/A'
        }`,
        buyerId: item?.buyerId,
        buyerName: item?.buyerName,
        buyerImage: item?.buyerData?.image,
        items:
          item.status === 'Invited'
            ? [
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
                  value: `${
                    item?.expiryDate
                      ? moment(item?.expiryDate).format('DD/MM/YYYY')
                      : 'N/A'
                  }`,
                },
              ]
            : [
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
              ],
        features:
          item.status === 'Invited'
            ? [
                {
                  key: 'Expected Ready for pick up',
                  value: item?.estimateTime
                    ? `${item.estimateTime} days`
                    : 'N/A',
                },
                {
                  key: 'RFQ Posted On',
                  value: `${
                    item?.createdAt
                      ? moment(item.createdAt).format('DD/MM/YYYY')
                      : 'N/A'
                  }`,
                },
                {
                  key: 'RFQ Accepted On',
                  value: `${
                    item?.updatedAt
                      ? moment(item?.updatedAt).format('DD/MM/YYYY')
                      : 'N/A'
                  }`,
                },
              ]
            : [
                {
                  key: 'RFQ Posted On',
                  value: `${
                    item?.createdAt
                      ? moment(item.createdAt).format('DD/MM/YYYY')
                      : 'N/A'
                  }`,
                },
                {
                  key: 'RFQ Accepted On',
                  value: `${
                    item?.updatedAt
                      ? moment(item?.updatedAt).format('DD/MM/YYYY')
                      : 'N/A'
                  }`,
                },
              ],
      }));
      setNewArray(updatedArray);
      showSpinner(false);
    }
  }, [data, loading, Acceptedfilter]);

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner || loading}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="accepted-rfq"
                  key={item}
                  status="seller-ongoing-rfq"
                  index={index}
                  onSendQuote={() =>
                    router.push(`/app/accepted-rfq-view-quote/${item.id}`)
                  }
                  onSendMessage={() => {
                    if (item?.buyerId) {     
                      localStorage.setItem(
                        'mDetails',
                        JSON.stringify({
                          buyerId: item?.buyerId,
                          name: item?.buyerName,
                          image: item?.buyerImage,
                        })
                      );
                      router.push('/app/message');
                    }else{
                      toast.error("Buyer ID not found")
                    }
                  }}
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

export default AcceptedRfq;
