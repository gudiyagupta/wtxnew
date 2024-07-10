'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';

// static imports
import RFQCard from '../../../components/cards/rfq-card';
import { GET_ONGOING_RFQ_LIST } from '../../../graphql/queries/rfq';
import toast from 'react-hot-toast';

const OnGoingRfq = (props: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const { currentSeller, Ongoingfilter } = props;

  const { data, loading } = useQuery(GET_ONGOING_RFQ_LIST, {
    variables: {
      filter: Ongoingfilter,
      sellerId: currentSeller,
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getOngoingDiscussionRFQList?.data;
      const updatedArray = res?.map((item: any) => ({
        buyerId: item?.buyerId,
        buyerName: item?.buyerName,
        buyerImage: item?.buyerData?.image,
        id: `${item.id}`,
        title: 'RFQ ID:',
        image:
          item?.status === 'Open'
            ? item?.attachments[0]?.url
            : item?.productImage ||
              'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
        title_value: `${item.id}`,
        btn_value: `${item.status}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} ${item.unit}`,
        subtitle3: 'Amount:',
        subtitle3_value:
          ` $${(item?.productUnitPrice * item?.quantity).toFixed(2)}` || ' N/A',
        items:
          item?.status === 'Invited'
            ? [
                {
                  key: 'RFQ Posted By: ',
                  value: `${item?.buyerName ? item?.buyerName : 'N/A'}`,
                },
                {
                  key: 'Send Quotation by: ',
                  // static data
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
                  value: `${item?.buyerName ? item?.buyerName : 'N/A'}`,
                },
              ],
        features:
          item?.status === 'Invited'
            ? [
                {
                  key: 'Expected Ready for pick up',
                  value: item?.estimateTime
                    ? `${item.estimateTime} days`
                    : 'N/A',
                },
                {
                  key: 'RFQ Posted On',
                  value: moment(item.createdAt).format('DD/MM/YYYY'),
                },
              ]
            : [
                {
                  key: 'RFQ Posted On',
                  value: moment(item.createdAt).format('DD/MM/YYYY'),
                },
              ],
      }));
      setNewArray(updatedArray);
      showSpinner(false);
    }
  }, [data, loading, Ongoingfilter]);

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner || loading}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="on-going-rfq"
                  key={item}
                  status="seller-ongoing-rfq"
                  index={index}
                  onSendQuote={() =>
                    router.push(`/app/onGoing-rfq-view-quote/${item.id}`)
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
                    } else {
                      toast.error('Buyer ID not found');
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

export default OnGoingRfq;
