'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

// statc imports
import RFQCard from '../../../components/cards/rfq-card';
import { GET_OPEN_RFQ_LIST } from '../../../../seller/graphql/queries/rfq';

const OpenRFQ = ({ formData }: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);

  console.log(formData, "form data open")
  let filter: object = {};
  if (formData.sortBy !== '') {
    filter = {
      sortBy: formData.sortBy,
    };
  }
  if(formData.rfqPostedDate !== "" || formData.startDate !== "" || formData.endDate !== ""){
    filter={
      ...filter,
      postedDate: {
        postedDateOption: formData.rfqPostedDate === "custom" ? null : formData.rfqPostedDate ? formData.rfqPostedDate  : null,
        startDate: formData.startDate ? formData.startDate :null,
        endDate: formData.endDate ? formData.endDate : null
      }
    }
  }

  const { data, loading } = useQuery(GET_OPEN_RFQ_LIST, {
    variables: {
      filter: filter,
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getOpenRFQList?.data;
      const updatedArray = res?.map((item: any) => ({
        id: `${item.id}`,
        title: 'RFQ ID:',
        image: `${item.productImage ?? ''}`,
        title_value: `${item.id}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} Units`,
        items: [
          {
            key: 'RFQ Posted By: ',
            value: `${item.buyerData?.name ? item.buyerData?.name: item?.buyerName ? item?.buyerName : "N/A" }`,
          },
        ],
        features: [
          {
            key: 'Current Bids',
            value: item?.currentBids?.toString()
              ? item?.currentBids?.toString()
              : '29',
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

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner || loading}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="open-rfq"
                  key={index}
                  index={index}
                  onSendQuote={() => {
                    router.push(`/app/open-rfq-quote-form/${item.id}`);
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

export default OpenRFQ;
