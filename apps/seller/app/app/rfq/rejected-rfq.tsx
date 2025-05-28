'use client';
import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
// custom
import RFQCard from '../../../components/cards/rfq-card';
import { Spinner } from '@wtx/shared/ui';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import {
  TRACK_REJECTED_RFQ_QUOTE_DETAILS,
  TRACK_RFQ_REJECTED_TAB_VIEW,
} from 'apps/seller/constants';
// api
import { GET_REJECTED_RFQ_LIST } from '../../../graphql/queries/rfq';

const RejectedRfq = (props: any) => {
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const { Rejectedfilter, currentSeller, cancelsearchParam } = props;
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState([]);

  // api to get rejected RFQ list
  const { data, loading } = useQuery(GET_REJECTED_RFQ_LIST, {
    variables: {
      filter: Rejectedfilter,
      sellerId: currentSeller,
    },
    fetchPolicy: 'network-only',
  });

  // data from api
  const rejectedListData = data?.getRejectedRFQList?.data;

  // map updated list
  const getUpdatedList = (listData: any) => {
    const updatedArray = listData?.map((item: any) => ({
      id: `${item?.id}`,
      title: 'RFQ ID:',
      image: `${item?.productImage ?? ''}`,
      title_value: `${item?.id}`,
      btn_value: item?.openRFQ ? 'Open' : 'Invited',
      subtitle1: `${item?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.quantity} ${item?.unit}`,
      subtitle3: 'Amount:',
      subtitle3_value: item?.overallPrice
        ? ` $${item?.overallPrice?.toFixed(2)}`
        : ' N/A',
      isSampleOrder: item?.isSampleOrder,
      items: [
        {
          key: 'RFQ Posted By: ',
          value: `${
            item?.buyerData?.name
              ? item?.buyerData?.name
              : item?.buyerName
              ? item?.buyerName
              : 'N/A'
          }`,
        },
        !item?.openRFQ && {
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
          value: item?.estimateTime ? `${item?.estimateTime} days` : 'N/A',
        },
        {
          key: 'RFQ Posted On',
          value: item?.createdAt
            ? formatDate(item?.createdAt, 'D-MMM-YY, HH:mm')
            : 'N/A',
        },
        {
          key: 'RFQ Rejected On',
          value: `${
            item?.updatedAt
              ? formatDate(item?.updatedAt, 'D-MMM-YY, HH:mm')
              : 'N/A'
          }`,
        },
      ],
    }));
    setNewArray(updatedArray);
    showSpinner(false);

    return updatedArray;
  };

  // get updated list
  const getRejectedRFQList = () => {
    showSpinner(true);
    try {
      if (rejectedListData) {
        if (cancelsearchParam === '') {
          // map updated list
          const updatedArray = getUpdatedList(rejectedListData);
          setNewArray(updatedArray);
          showSpinner(false);
        } else {
          // filter the result
          const filtered = rejectedListData?.filter((item: any) => {
            const searchTerm = cancelsearchParam?.toLowerCase();

            // based on product name
            const matchesName = item?.productName
              ?.toLowerCase()
              ?.includes(searchTerm);

            // based on rfq id
            const matchesRFQID = item.id?.toLowerCase()?.includes(searchTerm);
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

  // handle popup details
  const handleDetail = (id: any) => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_REJECTED_RFQ_QUOTE_DETAILS);

    setOpen(true);
    const FilterReason = rejectedListData?.filter(
      (item: any) => item?.id === id
    );
    setDetail(FilterReason);
  };

  // update array of list on change of filter or search
  useEffect(() => {
    if (rejectedListData) {
      const timer = setTimeout(() => {
        getRejectedRFQList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [cancelsearchParam, Rejectedfilter, rejectedListData]);

  useEffect(() => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_RFQ_REJECTED_TAB_VIEW);
  }, []);

  return (
    <>
      <div className="container rfq-container1 p-0 m-0">
        <Spinner show={spinner || loading}>
          {newArray?.length > 0 ? (
            <>
              {newArray?.map((item: any, index: number) => (
                <RFQCard
                  data={item}
                  type="rejected-rfq"
                  key={item?.id}
                  index={index}
                  onSendQuote={() => handleDetail(item?.id)}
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

      {/* view details popup */}
      {open && <ViewDetailsModal detail={detail} setOpen={setOpen} />}
    </>
  );
};

export default RejectedRfq;
