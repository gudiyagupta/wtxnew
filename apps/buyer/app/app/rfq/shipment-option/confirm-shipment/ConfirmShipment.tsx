'use client';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation, useQuery } from '@apollo/client';
import { usePlaidLink } from 'react-plaid-link';
import { usePathname, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import moment from 'moment';
// custom
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import useShipment from '../useShipment';
import {
  formatDate,
  formatPackageDimensions,
  formattedAddress,
} from 'apps/buyer/utils/functions';
import BankListModal from '../../../../../components/modal/select-bank';
import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';
import {
  RESET_CHOOSE_SHIPMENT_DATA,
  RESET_SELECTED_SHIPMENT_DATA,
} from 'apps/buyer/app/(store)/constant';
import { Spinner } from '@wtx/shared/ui';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import { PayxSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
// api
import { FETCH_BANK_LIST, GET_LINK_TOKEN } from 'apps/buyer/graphql/queries';
import {
  MAKE_TRANSFER,
  STORE_PLAID_CREDENTIALS,
} from 'apps/buyer/graphql/mutation';
import { SHIPMENT_BOOKING_API } from 'apps/buyer/graphql/mutation/shipment';
// css
import './confirmshipment.css';

const ConfirmShipment = () => {
  const [open, setOpen] = useState(false);
  const { fedExLogo } = useShipment();
  const { selectedShipmentData } = useSelector((state: any) => state);
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const ppdPoId = searchParams.get('ppdPoId');

  let toastId: any;
  const pathName = usePathname();
    
  const [bankListOpen, setBankListOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [existingModal, setExistingModal] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [deliveryDataInput, setDeliveryDataInput] = useState<any>([]);
  const [subOrderDataInput, setSubOrderDataInput] = useState<any>([]);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);
  // payx payment modal
  const [openPayxPaymentModal, setOpenPayxPaymentModal] =
    useState<boolean>(false);
  const [openPaymentOptionModal, setOpenPaymentOptionModal] =
    useState<boolean>(false);

  useSocketHook(pathName);
  // api - save shipment
  const [shipmentBookingAction, { loading: shipmentBookingLoading }] =
    useMutation(SHIPMENT_BOOKING_API);

  // api - fetch bank list
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // api - get plaid link token
  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // api - store plaid credentials
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // api - plaid payment
  const [makeTransfer] = useMutation(MAKE_TRANSFER, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // function for logo (need to replace once DHL & UPS integrated)
  const getProviderLogo = (serviceType: string) => {
    const logos = {
      FEDEX_INTERNATIONAL_CONNECT_PLUS: '/path/to/fedex-logo.png',
    };
    return fedExLogo?.src;
  };

  // shipment data mapping
  const shipmentDetails =
    selectedShipmentData &&
    Object?.keys(selectedShipmentData)?.map((key, index) => {
      const shipment = selectedShipmentData[key];
      return {
        id: key,
        subPO: index + 1,
        deliveryAddress: formattedAddress(shipment?.deliveryAddress) || 'N/A',
        pickupAddress: formattedAddress(shipment?.pickupAddress) || 'N/A',
        dimensions: formatPackageDimensions(shipment?.packageDimensions?.[0]),
        duration: formatDate(
          shipment?.option?.operationalDetail?.deliveryDate,
          'MM/DD/YYYY'
        ),
        logo: getProviderLogo(shipment?.serviceType),
        provider: shipment?.subCompany || 'N/A',
        price:
          shipment?.option?.ratedShipmentDetails?.[0]?.totalNetCharge || 'N/A',
        currency: shipment?.option?.ratedShipmentDetails?.[0]?.currency,
      };
    });

  // total price of sub orders
  const totalPrice = shipmentDetails
    ? shipmentDetails?.reduce(
        (sum: number, item: any) => sum + parseFloat(item?.price || 0),
        0
      )
    : 0;

  // set input for delivery & sellerPo
  useEffect(() => {
    if (selectedShipmentData) {
      const deliveryDataInput = selectedShipmentData
        ? Object?.values(selectedShipmentData)
            ?.filter((item: any) => item?.sellerIndex)
            ?.map((item: any) => ({
              index: item?.sellerIndex,
              fedexData: {
                serviceType: item?.serviceType,
              },
            }))
        : [];

      setDeliveryDataInput(deliveryDataInput);

      const sellerPoInput = selectedShipmentData
        ? Object.values(selectedShipmentData)
            ?.filter((item: any) => item?.sellerPoId) // Filter only items with sellerPoId
            ?.map((item: any) => ({
              sellerPoId: item?.sellerPoId, // Guaranteed to exist after filter
              fedexData: {
                serviceType: item?.serviceType || null,
              },
            }))
        : [];

      setSubOrderDataInput(sellerPoInput);
    }
  }, [selectedShipmentData]);

  // function to handle confirm shipment api
  const handleConfirmPayment = async (paymentId: string) => {
    try {
      // input payload for the mutation
      const inputPayload = {
        input: {
          ppdPoId: ppdPoId,
          paymentId: paymentId,
          DeliveryData: deliveryDataInput,
          subOrderData: subOrderDataInput,
        },
      };

      // api call - shipment booking
      const { data } = await shipmentBookingAction({
        variables: inputPayload,
      });

      // handle response
      if (data?.confirmBooking?.success) {
        toast.success(data?.confirmBooking?.message);
        // reset data in redux
        setTimeout(() => {
          setIsRedirecting(true);
          // redirect to rfq tab
          window.location.href = '/app/rfq';
          dispatch({
            type: RESET_CHOOSE_SHIPMENT_DATA,
          });
          dispatch({
            type: RESET_SELECTED_SHIPMENT_DATA,
          });
        }, 2000);
      } else {
        toast.error(data?.confirmBooking?.message);
      }
    } catch (error) {
      console.error('Error confirming booking:', error);
    }
  };

  // Plaid logic starts here
  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        toastId = toast.loading('Linking bank account...');
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'BUYER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
          setBankListOpen(true);
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
        toast.dismiss(toastId);
      } catch (err: any) {
        console.log(err.message);
        toast.dismiss(toastId);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setBankListOpen(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  // api call - plaid
  const makeTransferApiCall = async () => {
    // need to un-comment this in production
    // if (selectedBank?.balances?.available < totalPrice / 10) {
    //   toast.error('Insufficient Funds!');
    //   return;
    // }
    toastId = toast.loading('Payment Initiated');
    // setTranferLoader(true);
    try {
      const { data } = await makeTransfer({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            // note: added divide by 10 as plaid have max balance 200
            // need to change this later
            amount:
              totalPrice > 100
                ? (100).toFixed(2).toString()
                : (totalPrice / 10).toFixed(2).toString(),
            receipientEmail: 'vani@yopmail.com',
            receipientId: 'ad3e07ce-c502-40fd-bce2-842616837ac9',
            receipientName: 'WTX ADMIN',
            receipientType: 'ADMIN',
          },
          userType: 'BUYER',
        },
      });
      if (data?.makeTransfer?.success) {
        toast.dismiss(toastId);
        // on plaid payment success, call shipment booking api
        handleConfirmPayment(data?.makeTransfer?.paymentId);
      } else {
        toast.error(data?.makeTransfer?.message);
        toast.dismiss(toastId);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
    }
  };

  //
  const addBankHandler = () => {
    if (ready && fetchToken.length) {
      if (bankList?.length) setBankListOpen(true);
      else openPlaid();
    }
  };

    // function to handle payx success 
    const handlePayxSuccess = () => {
      const cleanup = PayxSocketListeners(
        socket,
        ppdPoId,
        totalPrice?.toFixed(2).toString(),
        // debug for date
        moment(new Date())
          .local()
          .format('YYYY-MM-DD')
          .toString()
      );
  
      return cleanup;
    }

    useEffect(()=>{
      if(openPayxPaymentModal){
        handlePayxSuccess()
      }
    },[socket, openPayxPaymentModal])

    useEffect(()=>{
      console.log("selectedShipmentData", selectedShipmentData)
    },[selectedShipmentData])
  return (
    <>
      <Spinner show={isRedirecting}>
        <div className="container my-5">
          <div className="container-2">
            <h1 className="title">Confirm your Shipment</h1>
            <div className="grid">
              {/* Shipment Details */}
              <div className="shipment-details">
                {shipmentDetails?.map((detail: any) => (
                  <div key={detail.id} className="shipment-card">
                    <div className="header">
                      <input type="checkbox" defaultChecked disabled />
                      <span>Sub PO: #{detail?.subPO}</span>
                    </div>
                    <p>
                      <strong>Delivery Address:</strong>{' '}
                      {detail?.deliveryAddress}
                    </p>
                    <p>
                      <strong>Pickup Address:</strong> {detail?.pickupAddress}
                    </p>
                    <p>
                      <strong>Package Dimensions:</strong> {detail?.dimensions}
                    </p>
                    <div className="footer-2">
                      <span>{detail?.duration}</span>
                      <div className="d-flex flex-column text-center">
                        <img
                          src={detail?.logo}
                          alt={`${detail?.provider} logo`}
                          className="shipment-logo"
                        />
                        <p>{detail?.provider}</p>
                      </div>
                      <span>
                        {detail?.price} {detail?.currency}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment Details */}
              <div className="card rounded shadow-sm  py-10 px-5">
                <h3 className="detail">Payment Details</h3>
                <div className="ms-2">
                  {shipmentDetails?.map((detail: any, index: number) => (
                    <p key={detail.id}>
                      {detail?.subPO}: {detail?.price}{' '}
                      {shipmentDetails?.[0]?.currency}
                    </p>
                  ))}
                </div>
                <p className="total">
                  <strong>Total:</strong>
                  {totalPrice} {shipmentDetails?.[0]?.currency}
                </p>
                {/* Proceed for Payment */}
                <div className="d-flex justify-content-center border-top border-secondary py-5">
                  <button
                    onClick={() => {
                      // addBankHandler();
                      setOpenPaymentOptionModal(true);
                    }}
                    className="btn btn-primary "
                    disabled={shipmentBookingLoading}
                  >
                    {!shipmentBookingLoading ? (
                      'Proceed for Payment'
                    ) : (
                      <ButtonSpinner />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* success popup */}
        {open && (
          <RejectInvitedRfq
            title="Congratulation! your payment has been initiated successfully!"
            btnName="Close"
            successHandler={() => {
              setOpen(false);
              window.location.href = '/app/rfq';
            }}
          />
        )}

        {/* bank list modal */}
        {bankListOpen && (
          <BankListModal
            banks={bankList}
            loading={bankLoader}
            addBank={() => {
              setBankListOpen(false);
              setExistingModal(true);
              ready && fetchToken.length && openPlaid();
            }}
            onClose={() => {
              setBankListOpen(false);
              setExistingModal(false);
            }}
            successHandler={() => {
              makeTransferApiCall();
            }}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
          />
        )}

        {/* choose payment option - payx / plaid */}
        {openPaymentOptionModal && (
            <PayxConfirmationModal
              title="Payment Options"
              subtitle="Choose Your Payment Options"
              btnName1="Plaid"
              btnName2="PayX"
              btnName3="Cancel"
              onClose={() => {
                setOpenPaymentOptionModal(false);
              }}
              successHandler={() => {
                setOpenPaymentOptionModal(false);
                addBankHandler();
              }}
              PayxSuccessHandler={() => {
                console.log("PayxSuccessHandler triggered!");
                setOpenPaymentOptionModal(false);
                setOpenPayxPaymentModal(true);
                // handlePayxSuccess()
              }}
            />
          )}

          {/* payx payment modal */}
            {openPayxPaymentModal && (
            <PayXPaymentModal
              onClose={() => {
                setOpenPayxPaymentModal(false);
              }}
            />
           
          )}
      </Spinner>
    </>
  );
};

export default ConfirmShipment;
