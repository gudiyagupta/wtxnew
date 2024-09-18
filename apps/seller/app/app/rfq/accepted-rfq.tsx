'use client';
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { usePlaidLink } from 'react-plaid-link';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
// api
import { GET_ACCEPTED_RFQ_LIST, RFQ_BY_QUOTE_ID } from '../../../graphql/queries/rfq';
import { MAKE_PAYMENT, STORE_PLAID_CREDS } from 'apps/seller/graphql/mutation/plaid';
import { FETCH_PLAID_DETAILS, GET_LINK_TOKEN } from 'apps/seller/graphql/queries/plaid';
// components
import { formatDate } from 'apps/seller/utils/functions';
import RFQCard from '../../../components/cards/rfq-card';
// modals
import IntegrityTracker from 'apps/seller/components/integrityTracker/tracker';
import AddIntegrityTracker from 'apps/seller/components/integrityTracker/trackerAddDetail';
import ConfirmTracker from 'apps/seller/components/integrityTracker/confirmTracker';
import DetailsModal from 'apps/seller/components/modal/DetailsModal';
import SelectBankModal from 'apps/seller/components/modal/SelectBankModal';

const AcceptedRfq = (props: any) => {
  const router = useRouter();
  const { Acceptedfilter, currentSeller, acceptedsearchParam } = props;

  const [spinner, showSpinner] = useState<boolean>(true);
  const [newArray, setNewArray] = useState<any[]>([]);
  const [openTrackerModal, setOpenTrackerModal] = useState<boolean>(false);
  const [openAddTracker, setOpenAddTracker] = useState<boolean>(false);
  const [openConfirmTracker, setOpenConfirmTracker] = useState<boolean>(false);
  const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false);
  const [productInfo, setProductInfo] = useState({});
  const [rfqDetails, setRfqDetails] = useState<any>({});

  // plaid states
  const [openBankListModal, setOpenBankListModal] = useState<boolean>(false);
  const [bankList, setBankList] = useState([]);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [transferLoader, setTranferLoader] = useState(false);
  let toastId: any;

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

  // get product data bu quote once clicked on place tracker button
  const [getProductData, { data: productData, loading: productDataLoading }] =
    useLazyQuery(RFQ_BY_QUOTE_ID);

  // api - tracker payment
  const [makeTransfer] = useMutation(MAKE_PAYMENT, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // store plaid creds
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // fetch plaid details
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // get link token
  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // state to manage payment input
  const [paymentInputData, setPaymentInputData] = useState({
    accountId: '',
    amount: '',
    receipientName: 'WTX',
    receipientEmail: 'vani@yopmail.com',
    receipientType: 'ADMIN',
    quoteId: '',
    orderId: '',
    paymentType: 'TRACKER',
  });

  // Plaid logic starts here
  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'SELLER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
          setOpenBankListModal(true);
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
      } catch (err: any) {
        console.log(err.message);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setOpenBankListModal(true);
    },
  };

  // plaid config
  const { open: openPlaid, ready } = usePlaidLink(config);

  // set token data
  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  // set bank list data
  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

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
      trackerData: item?.trackerData,
      orderStatus: item?.orderStatus,
      integrityTrackerRequired: item?.integrityTracker === true ? true : false,
      sellerPoId: item?.sellerPoId,
      quoteId: item?.quoteId,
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

  // function to handle plaid payment
  const handlePlaidPayment = async () => {
    toastId = toast.loading('Payment in progress...');
    setTranferLoader(true);
    try {
      const { data } = await makeTransfer({
        variables: {
          input: paymentInputData,
          userType: 'SELLER',
        },
      });
      if (data?.makeTransfer?.success) {
        toast.success(data?.makeTransfer?.message);
      } else {
        toast.error(data?.makeTransfer?.message);
      }
      toast.dismiss(toastId);
      setTranferLoader(false);
    } catch (err: any) {
      console.log(err?.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };

  // function to handle place tracker order button
  const handlePlaceTrackOrder = async (item: any) => {
    console.log('🎈 accepted RFQ item ', item);

    setRfqDetails(item);
    // call api - to get product data
    if (item?.id && item?.btn_value) {
      await getProductData({
        variables: {
          rfqId: item?.id,
          status: item?.btn_value === 'Open' ? 'OPEN' : 'INVITE',
        },
      });
    }

    if (item?.trackerData?.isPayed === false || item?.trackerData?.isPayed === null) {
      // integrityTrackerRequired === false, show confirmation modal to add tracker
      // if tracker isn't placed, show confirmation modal to add tracker
      if (item?.integrityTrackerRequired === false) {
        console.log(
          '1 🎈 integrityTrackerRequired ',
          item?.integrityTrackerRequired
        );
        setOpenTrackerModal(true);
      }
      // if tracker is required
      else if (item?.integrityTrackerRequired === true) {
        console.log(
          '2 🎈 integrityTrackerRequired',
          item?.integrityTrackerRequired
        );
        setPaymentInputData({
          ...paymentInputData,
          amount: parseFloat(item?.trackerData?.trackerCost).toFixed(2),
        });
        setOpenConfirmTracker(true);
      }
    }
    // if tracker is placed, show tracker details modal
    else {
      console.log(
        ' 3 🎈 tracker is placed ',
        item?.trackerData?.isPayed === true
      );
      setOpenViewDetailsModal(true);
    }
  };

  // set productInfo & update amount in payment input data
  useEffect(() => {
    if (productData) {
      // product data
      console.log(
        '🎈 product by quote data ',
        productData?.getProductByQuoteID?.data?.trackerData?.trackerCost
      );

      // Set product data once data is fetched
      setProductInfo(productData?.getProductByQuoteID?.data);
    }
  }, [productData]);

  // update account id in payment input data
  useEffect(() => {
    if (selectedBank) {
      console.log('🎈 selectedBank ', selectedBank);
      setPaymentInputData({
        ...paymentInputData,
        accountId: selectedBank?.account_id,
      });
    }
  }, [selectedBank]);

  // set rfq details
  useEffect(() => {
    if (rfqDetails) {
      console.log('🚀 ~ useEffect ~ rfqDetails:', rfqDetails);
      if (rfqDetails?.quoteId && rfqDetails?.sellerPoId)
        setPaymentInputData({
          ...paymentInputData,
          quoteId: rfqDetails?.quoteId,
          orderId: rfqDetails?.sellerPoId,
        });
    }
  }, [rfqDetails]);

  useEffect(() => {
    if (paymentInputData) {
      console.log('🚀 ~ useEffect ~ paymentInputData:', paymentInputData);
    }
  }, [paymentInputData]);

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
                  handlePlaceTrackOrder={() => handlePlaceTrackOrder(item)}
                  onSendQuote={
                    () =>
                      (window.location.href = `/app/accepted-rfq-view-quote/${item.id}`)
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

        {/* confirmation modal to add tracker or not */}
        {openTrackerModal && (
          <IntegrityTracker
            onClose={() => setOpenTrackerModal(false)}
            setOpenTracker={setOpenTrackerModal}
            setOpenAddTracker={setOpenAddTracker}
          />
        )}

        {/* modal to add tracker details */}
        {openAddTracker && (
          <AddIntegrityTracker
            onClose={() => setOpenAddTracker(false)}
            setOpenTracker={setOpenConfirmTracker}
            productInfo={productInfo}
          />
        )}

        {/* modal to confirm & pay for tracker */}
        {openConfirmTracker && (
          <ConfirmTracker
            onClose={() => setOpenConfirmTracker(false)}
            setOpenTracker={setOpenConfirmTracker}
            productInfo={productInfo}
            RfqDetails={rfqDetails}
            handleConfirmPay={() => setOpenBankListModal(true)}
          />
        )}

        {/* select bank */}
        {openBankListModal && (
          <SelectBankModal
            title="Select Bank"
            banks={bankList}
            loading={bankLoader}
            addBank={() => {
              setOpenBankListModal(false);
              setExistingModal(true);
              ready && fetchToken.length && openPlaid();
            }}
            onClose={() => {
              setOpenBankListModal(false);
              setExistingModal(false);
            }}
            successHandler={() => {
              refetchBankList();
              setOpenBankListModal(false);
            }}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
            handlePlaidPayment={handlePlaidPayment}
          />
        )}

        {/* details of tracker order - shows when tracker is placed */}
        {openViewDetailsModal && (
          <DetailsModal
            title="Tracker Order Details"
            onClose={() => setOpenViewDetailsModal(false)}
            productInfo={productInfo}
            rfqDetails={rfqDetails}
          />
        )}

      </div>
    </div>
  );
};

export default AcceptedRfq;
