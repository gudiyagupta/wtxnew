'use client';
import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
// custom
import RFQCard from '../../../components/cards/rfq-card';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_RFQ_OPEN_TAB_VIEW } from 'apps/seller/constants';
// api
import { GET_OPEN_RFQ_LIST } from '../../../../seller/graphql/queries/rfq';

const OpenRFQ = (props: any) => {
  const [spinner, showSpinner] = useState<boolean>(false);
  const [newArray, setNewArray] = useState<any[]>([]);

  const { openfilter, openSearchParam } = props;

  // api to get open RFQ list
  const { data, loading } = useQuery(GET_OPEN_RFQ_LIST, {
    variables: {
      filter: openfilter,
    },
    fetchPolicy: 'network-only',
  });

  // data from api
  const openRFQListData = data?.getOpenRFQList?.data;

  // map updated list
  const getUpdatedList = (listData: any) => {
    const updatedArray = listData?.map((item: any) => ({
      id: `${item?.id}`,
      title: 'RFQ ID:',
      image:
        item?.attachments?.length !== 0
          ? item?.attachments?.[0]?.url
          : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
      title_value: `${item?.id}`,
      subtitle1: `${item?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.quantity} ${item?.unit}`,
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
      ],
      features: [
        {
          key: 'Current Bids',
          value: item?.currentBids?.toString()
            ? item?.currentBids?.toString()
            : '0',
        },
        {
          key: 'RFQ Posted On',
          value: formatDate(item.createdAt, 'D-MMM-YY, HH:mm'),
        },
      ],
    }));

    return updatedArray;
  };

  // get updated list
  const getOpenList = () => {
    showSpinner(true);
    try {
      if (openRFQListData) {
        if (openSearchParam === '') {
          const updatedArray = getUpdatedList(openRFQListData);
          setNewArray(updatedArray);
          showSpinner(false);
        }
        // if search param exist
        else {
          const filtered = openRFQListData?.filter((item: any) => {
            const searchTerm = openSearchParam.toLowerCase();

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
    if (openRFQListData) {
      const timer = setTimeout(() => {
        getOpenList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [openSearchParam, openfilter, openRFQListData]);

  useEffect(()=>{
    // track mixpanel event
    trackMixpanelEvent(TRACK_RFQ_OPEN_TAB_VIEW);
  },[])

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
                    window.location.href = `/app/open-rfq-quote-form/${item.id}`;
                    // GTO
                    // routerr.push(`/app/open-rfq-quote-form/${item.id}`);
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
