'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import { jwtDecode } from 'jwt-decode';

// static imports
import RFQCard from '../../../components/cards/rfq-card';
import { GET_ONGOING_RFQ_LIST } from '../../../graphql/queries/rfq';

const OnGoingRfq = ({ formData }: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const [currentSeller, setcurrentSeller] = useState<any>(null);

  let filter: object = {};
  if (formData.sortBy) {
    filter = {
      sortBy: formData.sortBy,
    };
  }

  const { data, loading } = useQuery(GET_ONGOING_RFQ_LIST, {
    variables: {
      filter: filter,
      sellerId:currentSeller?.userId
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getOngoingDiscussionRFQList?.data;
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
        subtitle3_value: `${item.productUnitPrice ? item.productUnitPrice : "N/A"}`,
        items: [
          {
            key: 'RFQ Posted By: ',
            value: `${item?.buyerName ? item?.buyerName : "N/A" }`,
          },
          {
            key: 'Send Quotation by: ',
            // static data
            value: `${item?.expiryDate ? moment(item?.expiryDate).format('DD/MM/YYYY') : "N/A"}`,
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
        ],
      }));
      setNewArray(updatedArray);
      showSpinner(false);
    }
  }, [data, loading]);

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setcurrentSeller(decoded);
    }
  }, []);

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="on-going-rfq"
                  key={item}
                  index={index}
                  onSendQuote={() =>
                    router.push(`/app/onGoing-rfq-view-quote/${item.id}`)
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

export default OnGoingRfq;
