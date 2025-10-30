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
  buildPayxExtraBody,
  formatDate,
  formatPackageDimensions,
  formattedAddress,
} from 'apps/buyer/utils/functions';
import BankListModal from '../../../../../components/modal/select-bank';
import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';
import {
  RESET_BUYER_DATA,
  RESET_CHOOSE_SHIPMENT_DATA,
  RESET_PACKAGE_DETAILS_DATA,
  RESET_SELECTED_SHIPMENT_DATA,
} from 'apps/buyer/app/(store)/constant';
import { Spinner } from '@wtx/shared/ui';
import SubPOCard from './SubPOCard';
import PayerModal from './PayerModal';
import PackageDetailsModal from './PackageDetailsModal';
import useConfirmShipment from './useConfirmShipment';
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
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQGOX_RAISEDLOGISTICS } from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';

const ConfirmShipment = () => {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const [DirectOpen, setDirectOpen] = useState(false);
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);

  const {
    payerDataInput,
    checkPayerData,
    checkAdditionalData,
    selectedShipmentData,
    buyerDetails,
    chooseShipmentData,
    appendPackageDetails,
    getProviderLogo,
  } = useConfirmShipment();

  const ppdPoId = searchParams.get('ppdPoId');

  let toastId: any;
  const pathName = usePathname();

  const [bankListOpen, setBankListOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [existingModal, setExistingModal] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [amount, setamount] = useState('');
  const [deliveryDataInput, setDeliveryDataInput] = useState<any>([]);
  const [subOrderDataInput, setSubOrderDataInput] = useState<any>([]);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);
  const [sendamount,setsendamount]=useState('');
  const [platformfeeamount,setplatformamount]=useState('')
  const [payxResponse,setPayxResponse]=useState<any>([])
     const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    
    return PayxId;
  };
  // payer modal
  const [openPayerDetailModal, setOpenPayerDetailModal] = useState<any>({
    show: false,
    payerData: null,
  });
  // Additional Package Details
  const [openPackageDetailModal, setOpenPackageDetailModal] = useState<any>({
    show: false,
    uuid: '',
  });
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
  const { data: linkTokenData, refetch } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // api - store plaid credentials
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };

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

  // handle open payer modal
  const handleOpenPayerModal = () => {
    setOpenPayerDetailModal({
      show: true,
      payerData: null,
    });
  };

  // handle close payer modal
  const handleClosePayerModal = () => {
    setOpenPayerDetailModal({
      show: false,
      payerData: null,
    });
  };

  // handle close package modal
  const handleClosePackageModal = () => {
    setOpenPackageDetailModal({ show: false, uuid: '' });
  };

  // handle open package modal
  const handleOpenPackageModal = (uuid: string) => {
    setOpenPackageDetailModal({
      show: true,
      uuid: uuid,
    });
  };

  // shipment data mapping
  const shipmentDetails =
    selectedShipmentData &&
    Object?.keys(selectedShipmentData)?.map((key, index) => {
      const shipment = selectedShipmentData[key];
      return {
        id: key,
        subPO: index + 1,
        uuid: shipment?.uuid,
        deliveryAddress: formattedAddress(shipment?.deliveryAddress) || 'N/A',
        pickupAddress: formattedAddress(shipment?.pickupAddress) || 'N/A',
        dimensions: formatPackageDimensions(shipment?.packageDimensions?.[0]),
        duration: shipment?.option?.operationalDetail?.deliveryDate
          ? formatDate(
              shipment?.option?.operationalDetail?.deliveryDate,
              'MM/DD/YYYY'
            )
          : formatDate(shipment?.option?.date, 'MM/DD/YYYY') || 'N/A',
        logo: getProviderLogo(shipment?.mainCompany),
        provider: shipment?.subCompany ?? shipment?.serviceType ?? 'N/A',
        price:
          shipment?.option?.ratedShipmentDetails?.[0]?.totalNetCharge ??
          shipment?.option?.price ??
          'N/A',
        currency:
          shipment?.option?.ratedShipmentDetails?.[0]?.currency || 'USD',
        isInternationalShipment: shipment?.isInternationalShipment,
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
              ...(item?.serviceType?.toUpperCase().includes('DHL')
                ? {
                    dhlData: {
                      serviceType: item?.serviceType,
                    },
                  }
                : item?.serviceType?.toUpperCase().includes('UPS')
                ? {
                    upsData: {
                      serviceType: item?.serviceType,
                    },
                  }
                : {
                    fedexData: {
                      serviceType: item?.serviceType,
                    },
                  }),
              ...(item?.isInternationalShipment && {
                extraParams: {
                  totalCustomsValue:
                    item?.packageAdditionalDetails?.totalCustomsValue?.toString(),
                  commodities: [
                    {
                      unitPrice:
                        item?.packageAdditionalDetails?.unitPrice?.toString(),
                      additionalMeasures:
                        item?.packageAdditionalDetails?.additionalMeasures,
                      numberOfPieces:
                        item?.packageAdditionalDetails?.numberOfPieces?.toString(),
                      quantity: parseFloat(
                        item?.packageAdditionalDetails?.quantity
                      ),
                      quantityUnits:
                        item?.packageAdditionalDetails?.quantityUnits,
                      customsValue:
                        item?.packageAdditionalDetails?.customsValue?.toString(),
                      countryOfManufacture:
                        item?.packageAdditionalDetails?.countryOfManufacture,
                      cIMarksAndNumbers:
                        item?.packageAdditionalDetails?.cIMarksAndNumbers,
                      harmonizedCode:
                        item?.packageAdditionalDetails?.harmonizedCode,
                      description: item?.packageAdditionalDetails?.description,
                      name: item?.packageAdditionalDetails?.name,
                      weight: {
                        units: item?.packageAdditionalDetails?.weightUnit,
                        value: parseFloat(
                          item?.packageAdditionalDetails?.weight
                        ).toString(),
                      },
                      partNumber: item?.packageAdditionalDetails?.partNumber,
                      purpose: item?.packageAdditionalDetails?.purpose,
                      usmcaDetail: {
                        originCriterion:
                          item?.packageAdditionalDetails?.originCriterion,
                      },
                    },
                  ],
                },
              }),
            }))
        : [];

      setDeliveryDataInput(deliveryDataInput);

      const sellerPoInput = selectedShipmentData
        ? Object.values(selectedShipmentData)
            ?.filter((item: any) => item?.sellerPoId)
            ?.map((item: any) => ({
              sellerPoId: item?.sellerPoId,
              fedexData: {
                serviceType: item?.serviceType || null,
              },
              ...(item?.isInternationalShipment && {
                extraParams: {
                  totalCustomsValue:
                    item?.packageAdditionalDetails?.totalCustomsValue?.toString(),
                  commodities: [
                    {
                      unitPrice:
                        item?.packageAdditionalDetails?.unitPrice?.toString(),
                      additionalMeasures:
                        item?.packageAdditionalDetails?.additionalMeasures,
                      numberOfPieces:
                        item?.packageAdditionalDetails?.numberOfPieces?.toString(),
                      quantity: parseFloat(
                        item?.packageAdditionalDetails?.quantity
                      ),
                      quantityUnits:
                        item?.packageAdditionalDetails?.quantityUnits,
                      customsValue:
                        item?.packageAdditionalDetails?.customsValue?.toString(),
                      countryOfManufacture:
                        item?.packageAdditionalDetails?.countryOfManufacture,
                      cIMarksAndNumbers:
                        item?.packageAdditionalDetails?.cIMarksAndNumbers,
                      harmonizedCode:
                        item?.packageAdditionalDetails?.harmonizedCode,
                      description: item?.packageAdditionalDetails?.description,
                      name: item?.packageAdditionalDetails?.name,
                      weight: {
                        units: item?.packageAdditionalDetails?.weightUnit,
                        value: parseFloat(
                          item?.packageAdditionalDetails?.weight
                        ).toString(),
                      },
                      partNumber: item?.packageAdditionalDetails?.partNumber,
                      purpose: item?.packageAdditionalDetails?.purpose,
                      usmcaDetail: {
                        originCriterion:
                          item?.packageAdditionalDetails?.originCriterion,
                      },
                    },
                  ],
                },
              }),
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
          ...(buyerDetails && {
            payorData: {
              address: {
                // "usda": null,
                addressLine1: buyerDetails?.payerAddressLine1,
                addressLine2: buyerDetails?.payerAddressLine2,
                city: buyerDetails?.payerCity,
                state: buyerDetails?.payerState,
                country: buyerDetails?.payerCountry,
                zipCode: buyerDetails?.payerZipCode,
                // "longitude": null,
                // "latitude": null
              },
              contact: {
                personName: buyerDetails?.personName,
                emailAddress: buyerDetails?.emailAddress,
                phoneNumber: buyerDetails?.phoneNumber,
                phoneExtension: buyerDetails?.phoneExtension,
                companyName: buyerDetails?.companyName,
              },
              tins: [
                {
                  number: buyerDetails?.tinsNumber,
                  type: buyerDetails?.tinsType,
                },
              ],
            },
          }),
        },
      };

      // api call - shipment booking
      const { data } = await shipmentBookingAction({
        variables: inputPayload,
      });
      trackMixpanelEvent(BUYER_RFQGOX_RAISEDLOGISTICS, {
        status: data?.confirmBooking?.succes,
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
   const PayxExtraBody = buildPayxExtraBody(
      PaXUserId(),
'ad3e07ce-c502-40fd-bce2-842616837ac9',
  'WTX ADMIN',
               'BUYER',
                 'SHIPMENT',
                  "ADMIN",
                   getUserId(),
                 sendamount,
                parseFloat(totalPrice)?.toFixed(2),
                platformfeeamount,
               );
console.log("PayxExtraBody",PayxExtraBody)
console.log("payxResponse",payxResponse)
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
            amount: parseFloat(totalPrice).toFixed(2),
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
  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    toastId = toast.loading('Payment Initiated');
    const UserId = getUserId();
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'SHIPMENT',
            accountId: UserId,
            amount: parseFloat(totalPrice).toFixed(2),
            receipientEmail: 'vani@yopmail.com',
            receipientId: 'ad3e07ce-c502-40fd-bce2-842616837ac9',
            receipientName: 'WTX ADMIN',
            receipientType: 'ADMIN',
            image: receiptUrl,
            referenceId: transactionId,
          },
        },
      });
      if (data?.createPayment?.success) {
        toast.dismiss(toastId);
        handleConfirmPayment(data?.createPayment?.paymentId);
      } else {
        toast.error(data?.createPayment?.message);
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

  // function to check required details before payment
  const handleCheckValidation = () => {
    if (!checkPayerData()) {
      toast.error('Payer data is missing some fields.');
      return;
    } else if (!checkAdditionalData()) {
      toast.error('additional data is missing some fields.');
      return;
    } else {
      appendPackageDetails();
      setOpenPaymentOptionModal(true);
    }
  };

  useEffect(() => {
    // reset package details
    dispatch({
      type: RESET_PACKAGE_DETAILS_DATA,
    });
    // reset payer details
    dispatch({
      type: RESET_BUYER_DATA,
    });
  }, []);

  // function to handle payx success
  const handlePayxSuccess = () => {
    const cleanup = PayxSocketListeners(
      socket,
      ppdPoId,
      null,
      totalPrice?.toFixed(2).toString(),
      // debug for date
      moment(chooseShipmentData?.createdAt)
        .local()
        .format('YYYY-MM-DD')
        .toString(),
        PayxExtraBody,
        setPayxResponse
    );

    return cleanup;
  };

  useEffect(() => {
    if (openPayxPaymentModal) {
      handlePayxSuccess();
    }
  }, [socket, openPayxPaymentModal]);

  return (
    <>
      <Spinner show={isRedirecting}>
        <div className="container my-5">
          <div className="container-2">
            <h1 className="title">Confirm your Shipment</h1>
            {/* payer details */}
            {shipmentDetails?.some(
              (detail: any) => detail?.isInternationalShipment
            ) && (
              <div className="d-flex justify-content-end py-5">
                <button
                  onClick={handleOpenPayerModal}
                  className="btn btn-outline-dark"
                >
                  Add Payer Details
                </button>
              </div>
            )}

            <div className="row">
              {/* Shipment Details */}
              <div className="col-8 shipment-details">
                {shipmentDetails?.map((detail: any) => (
                  <SubPOCard
                    key={detail?.id}
                    detail={detail}
                    handleOpenPackageDetailModal={() =>
                      handleOpenPackageModal(detail?.uuid)
                    }
                  />
                ))}
              </div>

              {/* Payment Details */}
              <div className="col-4 card rounded shadow-sm  py-10 px-5">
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
                      const hasInternational = shipmentDetails?.some(
                        (detail: any) => detail?.isInternationalShipment
                      );

                      if (hasInternational) {
                        handleCheckValidation();
                      } else {
                        setOpenPaymentOptionModal(true);
                      }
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
              setDirectOpen(false);
            }}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
          />
        )}

        {/* payer modal */}
        {openPayerDetailModal?.show && (
          <PayerModal handleClose={handleClosePayerModal} />
        )}

        {/* package detail modal */}
        {openPackageDetailModal.show && (
          <PackageDetailsModal
            handleClose={handleClosePackageModal}
            uuid={openPackageDetailModal.uuid}
            currencyType={shipmentDetails?.[0]?.currency}
          />
        )}
        {/* choose payment option - payx / plaid */}
        {openPaymentOptionModal && (
          <PayxConfirmationModal
            // title="Payment Options"
            // subtitle="Choose Your Payment Options"
            // btnName1="Plaid"
            // btnName2="PayX"
            // btnName4="Direct Transfer"
            // btnName3="Cancel"
            ordertype="shipment"
            setplatformamount={setplatformamount}
            setsendamount={setsendamount}
            setamount={setamount}
            orderAmount={parseFloat(totalPrice).toFixed(2)}
            integrityTracker={false}
            onClose={() => {
              setOpenPaymentOptionModal(false);
            }}
            successHandler={() => {
              setOpenPaymentOptionModal(false);
              addBankHandler();
            }}
            PayxSuccessHandler={() => {
              setOpenPaymentOptionModal(false);
              setOpenPayxPaymentModal(true);
              
            }}
            DirectBankSuccessHandler={() => {
              setDirectOpen(true);
              setOpenPaymentOptionModal(false);
            }}
          />
        )}

        {/* payx payment modal */}
        {openPayxPaymentModal && (
          <PayXPaymentModal
            payxResponse={payxResponse}
            onClose={() => {
              setOpenPayxPaymentModal(false);
            }}
             acceptOrder={(transactionId: string) => handleConfirmPayment(transactionId)}
            
              animation={false}
          />
        )}
        {DirectOpen && (
          <DirectBankModal
            onClose={() => {
              setDirectOpen(false);
              setOpenPaymentOptionModal(false);
            }}
            onSubmit={makeDirectTransferApiCall}
          />
        )}
      </Spinner>
    </>
  );
};

export default ConfirmShipment;
