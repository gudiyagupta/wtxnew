'use client';

import { useQuery, useMutation } from '@apollo/client';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../assets/dropdown.png';
import Filters from '../../../../components/modal/plaid-payment';
import toast from 'react-hot-toast';
import { usePlaidLink } from 'react-plaid-link';

import BankListModal from '../../../../components/modal/select-bank';
import { GET_LINK_TOKEN, FETCH_BANK_LIST } from '../../../../graphql/queries';
import {
  STORE_PLAID_CREDENTIALS,
  MAKE_TRANSFER,
} from 'apps/buyer/graphql/mutation';
import { Spinner } from '@wtx/shared/ui';

const VerifyShipmentDetails = (props: any) => {
  const router = useRouter();
  const { id } = useParams();
  const [open, setOpen] = useState<boolean>(false);
  const [isAgreementChecked, setIsAgreementChecked] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [carrierDataSipDetail, setCarrierDataShipDetail] = useState<any>(null);
  const [carrierDataRateDetail, setCarrierDataRateDetail] = useState<any>(null);
  const [shipmentDetails, setShipmentDetails] = useState<any>(null);
  const [isLoading, setIsloading] = useState<boolean>(false);

  const [bankListOpen, setBankListOpen] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [transferLoader, setTranferLoader] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  let toastId: any;

  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [makeTransfer] = useMutation(MAKE_TRANSFER, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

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

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // Plaid logic starts here

  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      setTranferLoader(true);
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
        setTranferLoader(false);
      } catch (err: any) {
        console.log(err.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setBankListOpen(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  const makeTransferApiCall = async () => {
    // Todo : Uncomment after we are getting the total amount to be paid
    // if (selectedBank?.balances?.available < QuoteDetail?.overallPrice) {
    //   toast.error('Insufficient Funds!');
    //   return;
    // }
    toastId = toast.loading('Payment in progress...');
    setTranferLoader(true);
    try {
      const { data } = await makeTransfer({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            // // Todo : Harcoded for now - Remove after confirmation with Vipin
            amount: parseFloat(carrierDataRateDetail?.shipping_amount?.amount)
              .toFixed(2)
              .toString(),
            receipientEmail: 'vani@yopmail.com',
            receipientId: '1234567890',
            receipientName: 'Vipin',
            receipientType: 'SELLER',
          },
          userType: 'BUYER',
        },
      });
      if (data?.makeTransfer?.success) {
        window.localStorage?.setItem(
          'buyerPaymentId',
          data?.makeTransfer?.paymentId
        );
        router.push('/app/payment-confirmation');
      } else {
        toast.error(data?.makeTransfer?.message);
      }
      toast.dismiss(toastId);
      setTranferLoader(false);
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };

  const addBankHandler = () => {
    if (ready && fetchToken.length) {
      setAcceptOpen(false);
      if (bankList?.length) setBankListOpen(true);
      else openPlaid();
    }
  };

  useEffect(() => {
    setIsloading(true);
    if (typeof window !== 'undefined') {
      const storedCarrierData = localStorage.getItem('buyercarriedData');
      const extractedCarrierData = storedCarrierData
        ? JSON.parse(storedCarrierData)
        : null;
      console.log('extractedCarrierData', extractedCarrierData);
      setCarrierDataShipDetail(
        extractedCarrierData?.[0]?.shipment?.shipments?.[0]
      );
      setCarrierDataRateDetail(extractedCarrierData?.[0]?.rates?.[0]);

      const storedShipmentDetails = localStorage.getItem(
        'BuyerShipmentDetails'
      );
      const extractedShipmentDetails = storedShipmentDetails
        ? JSON.parse(storedShipmentDetails)
        : null;
      setShipmentDetails(extractedShipmentDetails);
    }
    setIsloading(false);
  }, [isLoading]);
  // CreateShipmentLabel
  const createShipMentLabel = async () => {
    const data = {
      rate_id: carrierDataRateDetail?.rate_id,
      shipment_id: carrierDataSipDetail?.shipment_id,
    };
    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    };
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/shipment/labels`,
        requestOptions
      );
      const result = await response.json();
      if (result) {
        window?.localStorage?.setItem('buyerLabelData', JSON.stringify(result));
        toast.success('Label Created Successfully!');
      }
    } catch (error) {
      console.log('error', error);
    }
  };
  const handleBack = async () => {
    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/shipment/${carrierDataSipDetail?.shipment_id}/cancel`,
        requestOptions
      );
      const result = await response.json();
      toast.error('Your shipment has been cancelled');
      if (result) {
        window.location.href = `/app/carrier/${id}`;
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  const handleProceedToPay = () => {
    if (isAgreementChecked) {
      createShipMentLabel();
      addBankHandler();
      setError('');
    } else {
      setError(
        'Please confirm your shipment details before proceeding to pay.'
      );
    }
  };
  console.log('ShipmentDetailData', shipmentDetails);
  console.log('carrierDataRateDetail', carrierDataRateDetail);
  console.log('carrierDataRateDetail', carrierDataRateDetail);
  return (
    <Spinner show={isLoading || bankLoader}>
      <div className="container">
        <div className="table-tabs rounded rf-det-container">
          <div className="d-flex justify-content-between detail-top-box">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
              onClick={handleBack}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Go Back</h5>
            </div>
          </div>
          <div className="mt-5">
            <h4 className="text-center mb-9">Verify & Confirm Details</h4>

            <div className="row g-3 align-items-center mt-2 ms-5">
              <div className="col-3">
                <label htmlFor="price" className="col-form-label">
                  Carrier:
                </label>
              </div>
              <div className="col-4">
                <p className="mb-0">
                  {carrierDataRateDetail?.carrier_friendly_name}
                </p>
              </div>
            </div>

            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3">
                <label className="col-form-label">Pick Up Address</label>
              </div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.address_line1}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.address_line2}
                  disabled
                />
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.country_code}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.state_province}
                  disabled
                />
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.city_locality}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.postal_code}
                  disabled
                />
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_from?.phone}
                  disabled
                />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="textarea-input" className="form-big-label mb-3">
                Package Dimension/Weight
              </label>
              {shipmentDetails?.dimensions?.map((item: any, index: any) => {
                return (
                  <>
                    <div className="container p-0 m-0 mt-2">
                      <div className="row p-0 m-0">
                        <div className="col-12 col-sm-6 m-0 p-0">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              <span className="form-label-required">*</span>
                              Dimension (L x W x H Per Box)
                            </span>
                          </label>
                          <div className="d-flex align-items-center">
                            <span className="form-label-custom me-2">L</span>
                            <input
                              type="text"
                              id="quantity"
                              className="form-control custom-input w-50 me-2"
                              name="length"
                              value={item?.length}
                              disabled
                            />
                            <span className="form-label-custom me-2">W</span>
                            <input
                              type="text"
                              id="quantity"
                              className="form-control custom-input w-50 me-2"
                              name="width"
                              value={item?.width}
                              required
                              disabled
                            />
                            <span className="form-label-custom me-2">H</span>
                            <input
                              type="text"
                              id="quantity"
                              className="form-control custom-input w-50 me-2"
                              name="height"
                              value={item?.height}
                              required
                              disabled
                            />
                            <div className="custom-select-dropdown w-50">
                              <select
                                className="form-control"
                                name="measurementUnit"
                                disabled
                                value={item?.measurementUnit}
                              >
                                <option value="centimeter">CM</option>
                                <option value="inch">INCH</option>
                              </select>
                              <img
                                src={dropdown.src}
                                className="dropdown-icon"
                                alt="dropdown"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom ms-2">
                              <span className="form-label-required">*</span>
                              Weight(Per Box)
                            </span>
                          </label>
                          <div className="d-flex align-items-center">
                            <input
                              type="text"
                              id="quantity"
                              className="form-control custom-input w-50 ms-2 me-2"
                              name="weight"
                              value={item?.weight}
                              disabled
                            />
                            <div className="custom-select-dropdown w-50">
                              <select
                                className="form-control"
                                name="unit"
                                required
                                disabled
                                value={item?.unit}
                              >
                                <option value="ounce">OUNCE</option>
                                <option value="pound">POUND</option>
                                <option value="gram">GRAM</option>
                                <option value="kilogram">KG</option>
                              </select>

                              <img
                                src={dropdown.src}
                                className="dropdown-icon"
                                alt="dropdown"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom ms-2">
                              <span className="form-label-required">*</span># of
                              Boxes
                            </span>
                          </label>
                          <div className="d-flex align-items-center justify-content-between">
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 ms-2"
                              name="no_of_box"
                              value={item?.boxCount}
                            />
                            <div></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })}
            </div>

            <div className="mt-2">
              <p className="fw-bold">Please fill the below required details:</p>
            </div>

            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3">
                <label className="col-form-label">Delivery Address</label>
              </div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.address_line1}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.address_line2}
                  disabled
                />
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.country_code}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.state_province}
                  disabled
                />
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.city_locality}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.postal_code}
                  disabled
                />
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  value={carrierDataSipDetail?.ship_to?.phone}
                  disabled
                />
              </div>
            </div>

            <div className="row mt-8 align-items-center my-4 mx-2">
              <div className="col-3">
                <label htmlFor="price" className="col-form-label">
                  Shipment Date
                </label>
              </div>
              <div className="col-4">
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  name="pickupDate"
                  className="cursor-pointer mt-1 ship-dropdown"
                  value={shipmentDetails?.pickupAddress?.ship_date}
                  disabled
                />
              </div>
            </div>

            <div className="row align-items-center my-4 mx-2">
              <div className="col-md-4 col-xs-12 ">
                <div className="d-flex justify-content-between">
                  <p className="confirmationText">Shipment Amount</p>
                  <p className="confirmationText">
                    $ {carrierDataRateDetail?.shipping_amount?.amount || 'N/A'}
                  </p>
                </div>
                <div className="d-flex justify-content-between">
                  <p className="confirmationText">Insurance Amount</p>
                  <p className="confirmationText">
                    $ {carrierDataRateDetail?.insurance_amount?.amount || 'N/A'}
                  </p>
                </div>
                <div className="d-flex justify-content-between">
                  <p className="confirmationText">Total Amount to be paid</p>
                  <p className="confirmationText">
                    $
                    {carrierDataRateDetail?.shipping_amount?.amount +
                      carrierDataRateDetail?.other_amount?.amount || 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="my-4">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="confirmCheck"
                  checked={isAgreementChecked}
                  onChange={() => setIsAgreementChecked(!isAgreementChecked)}
                />
                <label className="form-check-label" htmlFor="confirmCheck">
                  I confirm that the details above are correct and ready to
                  proceed to payment.
                </label>
              </div>
              {error && <p className="text-danger mt-2">{error}</p>}
            </div>

            <div className="mt-5 mb-10 d-flex justify-content-center">
              <button
                className="btn btn-outline-dark"
                onClick={handleProceedToPay}
                disabled={transferLoader}
              >
                Proceed to Pay
              </button>
            </div>
          </div>

          {open && <Filters onClose={() => setOpen(false)} />}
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
        </div>
      </div>
    </Spinner>
  );
};

export default VerifyShipmentDetails;
