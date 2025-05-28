'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';

// static imports
import RFQCard from '../../../components/cards/rfq-card';
import { GET__INVITED_RFQ_LIST } from '../../../graphql/queries/rfq';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_RFQ_INVITED_TAB_VIEW } from 'apps/seller/constants';

const InvitedRfq = (props: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(false);
  const [newArray, setNewArray] = useState<any[]>([]);
  const { invitedfilterr, currentSeller, invitedSearchParam } = props;

  // api to get invited RFQ list
  const { data, loading } = useQuery(GET__INVITED_RFQ_LIST, {
    variables: {
      filter: invitedfilterr,
      sellerId: currentSeller,
    },
    fetchPolicy: 'network-only',
  });

  // data from api
  const invitedRFQListData = data?.getInvitedRFQList?.data;

  // map updated list
  const getUpdatedList = (listData: any) => {
    const updatedArray = listData?.map((item: any) => ({
      id: `${item.id}`,
      title: 'RFQ ID:',
      image: `${item.productImage ?? ''}`,
      title_value: `${item.id}`,
      subtitle1: `${item.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item.quantity} ${item.unit}`,
      subtitle3: 'Amount:',
      subtitle3_value:
        ` $${(item?.productUnitPrice * item?.quantity).toFixed(2)}` || ' N/A',
      isSampleOrder: item?.isSampleOrder,
      items: [
        {
          key: 'RFQ Posted By: ',
          value: item?.buyerName
            ? `${item.buyerName.slice(0, 20)}${
                item.buyerName.length > 50 ? '...' : ''
              }`
            : 'N/A',
        },
        {
          key: 'Send Quotation by: ',
          value: `${
            item?.expiryDate
              ? formatDate(item?.expiryDate, 'D-MMM-YY, HH:mm')
              : 'N/A'
          }`,
        },
      ],
      features: [
        {
          key: 'Expected Ready for pick up',
          value: item?.estimateTime ? `${item.estimateTime} days` : 'N/A',
        },
        {
          key: 'RFQ Posted On',
          value: item?.createdAt
            ? formatDate(item?.createdAt, 'D-MMM-YY, HH:mm')
            : 'N/A',
        },
      ],
    }));

    return updatedArray;
  };

  // get updated list
  const getInvitedRFQList = () => {
    showSpinner(true);
    try {
      if (invitedRFQListData) {
        if (invitedSearchParam === '') {
          // map updated list
          const updatedArray = getUpdatedList(invitedRFQListData);
          setNewArray(updatedArray);
          showSpinner(false);
        } else {
          // filter the result
          const filtered = invitedRFQListData?.filter((item: any) => {
            const searchTerm = invitedSearchParam.toLowerCase();

            // based on product name
            const matchesName = item.productName
              .toLowerCase()
              .includes(searchTerm);

            // based on rfq id
            const matchesRFQID = item.id?.toLowerCase().includes(searchTerm);
            return matchesName || matchesRFQID;
          });

          // map updated list
          const updatedArray = getUpdatedList(filtered);

          setNewArray(updatedArray);
          showSpinner(false);
        }
      }
    } catch (error) {
      console.log(error);
      showSpinner(false);
    }
  };

  // update array of list on change of filter or search
  useEffect(() => {
    if (invitedRFQListData) {
      const timer = setTimeout(() => {
        getInvitedRFQList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [invitedSearchParam, invitedfilterr, invitedRFQListData]);

  useEffect(() => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_RFQ_INVITED_TAB_VIEW);
  }, []);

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
                  onSendQuote={
                    () =>
                      (window.location.href = `/app/invited-rfq-submit-quote/${item.id}`)
                    // GTI
                    // routerr.push(`/app/invited-rfq-submit-quote/${item.id}`)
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
