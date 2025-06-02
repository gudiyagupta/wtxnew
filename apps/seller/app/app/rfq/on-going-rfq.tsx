'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import toast from 'react-hot-toast';

// static imports
import { Spinner } from '@wtx/shared/ui';
import RFQCard from '../../../components/cards/rfq-card';
import { formatDate } from 'apps/seller/utils/functions';
import { TRACK_RFQ_ONGOING_TAB_VIEW } from 'apps/seller/constants';
import { trackMixpanelEvent } from 'apps/seller/utils';
// api
import { GET_ONGOING_RFQ_LIST } from '../../../graphql/queries/rfq';

const OnGoingRfq = (props: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const { currentSeller, Ongoingfilter, OngoingsearchParam } = props;

  // api to get ongoing RFQ list
  const { data, loading } = useQuery(GET_ONGOING_RFQ_LIST, {
    variables: {
      filter: Ongoingfilter,
      sellerId: currentSeller,
    },
    fetchPolicy: 'network-only',
  });

  // data from api
  const ongoingListData = data?.getOngoingDiscussionRFQList?.data;

  // map updated list
  const getUpdatedList = (listData: any) => {
    const updatedArray = listData?.map((item: any) => ({
      buyerId: item?.buyerId,
      buyerName: item?.buyerName,
      buyerImage: item?.buyerData?.image,
      id: `${item.id}`,
      title: 'RFQ ID:',
      image:
        item?.status === 'Open' && item?.attachments?.length !== 0
          ? item?.attachments?.[0]?.url
          : item?.productImage ||
            'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
      title_value: `${item?.id}`,
      btn_value: `${item?.status}`,
      subtitle1: `${item?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.quantity} ${item?.unit}`,
      subtitle3: 'Amount:',
      subtitle3_value:
        ` $${(item?.productUnitPrice * item?.quantity)?.toFixed(2)}` || ' N/A',
      isSampleOrder: item?.isSampleOrder,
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
                    ? formatDate(item?.expiryDate, 'D-MMM-YY, HH:mm')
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
                value: item?.estimateTime ? `${item.estimateTime} days` : 'N/A',
              },
              {
                key: 'RFQ Posted On',
                value: item.createdAt
                  ? formatDate(item.createdAt, 'D-MMM-YY, HH:mm')
                  : 'N/A',
              },
            ]
          : [
              {
                key: 'RFQ Posted On',
                value: item?.createdAt
                  ? formatDate(item.createdAt, 'D-MMM-YY, HH:mm')
                  : 'N/A',
              },
            ],
    }));
    return updatedArray;
  };

  // get updated list
  const getOngoingRFQList = () => {
    showSpinner(true);
    try {
      if (ongoingListData) {
        if (OngoingsearchParam === '') {
          // map updated list
          const updatedArray = getUpdatedList(ongoingListData);
          setNewArray(updatedArray);
          showSpinner(false);
        } else {
          // filter the result
          const filtered = ongoingListData?.filter((item: any) => {
            const searchTerm = OngoingsearchParam.toLowerCase();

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
    if (ongoingListData) {
      const timer = setTimeout(() => {
        getOngoingRFQList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [OngoingsearchParam, Ongoingfilter, ongoingListData]);

  useEffect(() => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_RFQ_ONGOING_TAB_VIEW);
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
                  type="on-going-rfq"
                  key={item?.id}
                  status="seller-ongoing-rfq"
                  index={index}
                  onSendQuote={
                    () =>
                      (window.location.href = `/app/onGoing-rfq-view-quote/${item.id}`)
                    // GTI
                    // routerr.push(`/app/onGoing-rfq-view-quote/${item.id}`)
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
