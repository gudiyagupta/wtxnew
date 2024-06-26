'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

// static imports
import RFQCard from '../../../components/cards/rfq-card';
import { GET__INVITED_RFQ_LIST } from '../../../graphql/queries/rfq';

const InvitedRfq = (props:any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const {invitedfilterr,currentSeller} =props

  // let filter: object = {};
  // if (formData.sortBy !== "") {
  //   filter = {
  //     sortBy: formData.sortBy,
  //   };
  // }

  // if(formData.rfqPostedDate !== "" || formData.startDate !== "" || formData.endDate !== ""){
  //   filter={
  //     ...filter,
  //     postedDate: {
  //       postedDateOption: formData.rfqPostedDate === "custom" ? null : formData.rfqPostedDate ? formData.rfqPostedDate  : null,
  //       startDate: formData.startDate ? formData.startDate :null,
  //       endDate: formData.endDate ? formData.endDate : null
  //     }
  //   }
  // }

  const { data, loading } = useQuery(GET__INVITED_RFQ_LIST, {
    variables: {
      filter: invitedfilterr,
      sellerId:currentSeller
    },
  });

  useEffect(() => {
    if (!loading) {
      const res = data?.getInvitedRFQList?.data;
      const updatedArray = res?.map((item: any) => ({
        id: `${item.id}`,
        title: 'RFQ ID:',
        image: `${item.productImage ?? ''}`,
        title_value: `${item.id}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} ${item.unit}`,
        subtitle3: 'Amount:',
        // static data
        subtitle3_value: ` $${(item?.productUnitPrice * item?.quantity).toFixed(2)}`||' N/A',
        items: [
          {
            key: 'RFQ Posted By: ',
            value: item?.buyerName 
            ? `${item.buyerName.slice(0, 20)}${item.buyerName.length > 50 ? '...' : ''}` 
            : "N/A"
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
        ],
      }));
      setNewArray(updatedArray);
      showSpinner(false);
    }
  }, [data, loading,invitedfilterr]);



  
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner || loading}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="invited-rfq"
                  key={item}
                  index={index}
                  onSendQuote={() =>
                    router.push(`/app/invited-rfq-submit-quote/${item.id}`)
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

export default InvitedRfq;
