'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RFQCard from '../../../components/cards/rfq-card';
import { GET_ACCEPTED_RFQ_LIST } from '../../../graphql/queries/rfq';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import { formatDate } from 'apps/seller/utils/functions';
import IntegrityTracker from 'apps/seller/components/integrityTracker/tracker';
import AddIntegrityTracker from 'apps/seller/components/integrityTracker/trackerAddDetail';
import ConfirmTracker from 'apps/seller/components/integrityTracker/confirmTracker';

const AcceptedRfq = (props: any) => {
  const router = useRouter();
  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const [openTrackerModal, setOpenTrackerModal] = useState<boolean>(false);
  const [openAddTracker, setOpenAddTracker] = useState<boolean>(false);
  const [openConfirmTracker, setOpenConfirmTracker] = useState<boolean>(false);
  const { Acceptedfilter, currentSeller, acceptedsearchParam } = props;

  // api to get accepted RFQ list
  const { data, loading } = useQuery(GET_ACCEPTED_RFQ_LIST, {
    variables: {
      filter: Acceptedfilter,
      sellerId: currentSeller,
    },
    fetchPolicy: 'network-only',
  });

  // data from api
  const acceptedRFQListData = data?.getAcceptedRFQList?.data;

  // map updated list
  const getUpdatedList = (listData: any) => {
    const updatedArray = listData?.map((item: any) => ({
      id: `${item.id}`,
      title: 'PO ID:',
      image:
        item?.status === 'Invited'
          ? `${item.productImage}`
          : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
      title_value: `${item.sellerPoId}`,
      btn_value: `${item.status}`,
      subtitle1: `${item.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item.quantity} ${item.unit}`,
      subtitle3: 'Amount:',
      subtitle3_value: `${
        item.productUnitPrice
          ? ` $${(item.productUnitPrice * item.quantity).toFixed(2)}`
          : ' N/A'
      }`,
      buyerId: item?.buyerId,
      buyerName: item?.buyerName,
      buyerImage: item?.buyerData?.image,
      placeTrackerOrder : item?.trackerData?.isPayed === false ? false : true,
      // orderStatus - change once done from backend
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
                    ? formatDate(item?.expiryDate, 'MM/DD/YYYY')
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
                value: item?.estimateTime ? `${item.estimateTime} days` : 'N/A',
              },
              {
                key: 'RFQ Posted On',
                value: `${
                  item?.createdAt
                    ? formatDate(item.createdAt, 'MM/DD/YYYY')
                    : 'N/A'
                }`,
              },
              {
                key: 'RFQ Accepted On',
                value: `${
                  item?.updatedAt
                    ? formatDate(item.updatedAt, 'MM/DD/YYYY')
                    : 'N/A'
                }`,
              },
            ]
          : [
              {
                key: 'RFQ Posted On',
                value: `${
                  item?.createdAt
                    ? formatDate(item.createdAt, 'MM/DD/YYYY')
                    : 'N/A'
                }`,
              },
              {
                key: 'RFQ Accepted On',
                value: `${
                  item?.updatedAt
                    ? formatDate(item.updatedAt, 'MM/DD/YYYY')
                    : 'N/A'
                }`,
              },
            ],
    }));

    return updatedArray;
  };

  // get updated list
  const getAcceptedList = () => {
    showSpinner(true);
    try {
      if (acceptedRFQListData) {
        if (acceptedsearchParam === '') {
          const updatedArray = getUpdatedList(acceptedRFQListData);
          setNewArray(updatedArray);
          showSpinner(false);
        }
        // if search param exist
        else {
          const filtered = acceptedRFQListData?.filter((item: any) => {
            const searchTerm = acceptedsearchParam.toLowerCase();

            // based on product name
            const matchesName = item.productName
              .toLowerCase()
              .includes(searchTerm);

            // based on seller po id
            const matchesRFQID = item.sellerPoId
              ?.toLowerCase()
              .includes(searchTerm);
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
    if (acceptedRFQListData) {
      const timer = setTimeout(() => {
        getAcceptedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [acceptedsearchParam, Acceptedfilter, acceptedRFQListData]);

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
                  onPlaceTrackOrder={() => setOpenTrackerModal(true)}
                  onSendQuote={() =>
                    window.location.href=`/app/accepted-rfq-view-quote/${item.id}`
                      // GTI
                    // routerr.push(`/app/accepted-rfq-view-quote/${item.id}`)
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
        {openTrackerModal && (
          <IntegrityTracker
            onClose={() => setOpenTrackerModal(false)}
            setOpenTracker={setOpenTrackerModal}
            setOpenAddTracker={setOpenAddTracker}
          />
        )}
        {openAddTracker && (
          <AddIntegrityTracker
            onClose={() => setOpenAddTracker(false)}
            setOpenTracker={setOpenConfirmTracker}

          />
        )}
         {openConfirmTracker && (
          <ConfirmTracker
            onClose={() => setOpenConfirmTracker(false)}
            setOpenTracker={setOpenConfirmTracker}
          />
        )}
      </div>
    </div>
  );
};

export default AcceptedRfq;
