'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { GET_REJECTED_RFQ_LIST } from '../../../graphql/queries/rfq';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import { jwtDecode } from 'jwt-decode';

const RejectedRfq = ({ formData, currentSeller }: any) => {
  const router = useRouter();

  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);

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

  const { data, loading } = useQuery(GET_REJECTED_RFQ_LIST, {
    variables: {
      filter: filter,
       // for displaying hte data use static id
      // sellerId:"b6b3b800-f67e-4e98-9936-9e670e026caf",
      sellerId: currentSeller
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getRejectedRFQList?.data;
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
           value: `${item?.expiryDate ? moment(item?.expiryDate).format('DD/MM/YYYY')  : "N/A"}`,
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
            key: 'RFQ Rejected On',
            value: `${item?.updatedAt ? moment(item?.updatedAt).format('DD/MM/YYYY')  : "N/A"}`,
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
