'use client';

import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import {
  ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL,
  GET_ORDERS,
} from 'apps/buyer/graphql/queries';
import { Formik } from 'formik';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';

import { convertAmountToWords } from 'apps/buyer/components/number-converter/page';
import dropdown from '../../../../../../../assets/dropdown.png';
import { formatDecimalPrice } from 'apps/buyer/app/app/rfq/accepted-action-needed';
import parse from 'html-react-parser';
import PoModal from 'apps/buyer/components/integrityTracker/poModal';
import SubOrderDetails from 'apps/buyer/components/suborderDetail/page';
import SellerShipmentDetail from 'apps/buyer/components/sellerShip/SellerShipDetail';
import { COUNTRIES_STATES_API } from 'apps/buyer/constants/env';
import { PriceBreakDownCard } from 'apps/buyer/components/cards/price-breakdown';
type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [showPoPopUp, setShowPoPopup] = useState(false);
  const [productIndex, setProductIndex] = useState<string>('');
  const [productName, setProductName] = useState<string>('');
  const [countries, setCountries] = useState<
    { name: string; states: string[] }[]
  >([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [UserId, setUserId] = useState('');
  const [initialValues, setInitialValues] = useState({
    addressLine1: '',
    addressLine2: '',
    country: '',
    state: '',
    zipCode: '',
    city: '',
    deliveryAddress: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      state: '',
      zipCode: '',
      city: '',
    },
  });
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
    orderStatus: 'OPEN',
    poType: 'Seller',
  });
  const poId: any = params.id;
  const { loading, data } = useQuery(ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL, {
    variables: { poId: poId },
  });
  useEffect(() => {
    const userid = window.localStorage.getItem('userId') || '';
    SetOrderFilter({ ...orderFIlter, buyerId: userid });
    setUserId(userid);
  }, []);
  const { data: OrderList } = useQuery(GET_ORDERS, {
    variables: {
      input: orderFIlter,
    },
    skip: !UserId,
  });
  useEffect(() => {
    // Fetch countries and their states from an API
    const fetchCountries = async () => {
      try {
        const response = await fetch(COUNTRIES_STATES_API as string);
        const data = await response.json();
        console.log('data.data', data.data);
        setCountries(data.data);
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    };

    fetchCountries();
  }, []);
  const getCities = async (state: string, country: string) => {
    const raw = {
      country: country,
      state: state,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/state/cities',
        requestOptions
      );
      const result = await response.json();
      setSelectedCities(result?.data); // Update selected cities based on fetched data
    } catch (error) {
      console.log('Error fetching cities:', error);
    }
  };

  console.log('OrderList', OrderList);
  const getData = data?.searchOrders?.items;
  const Accepted_Ppd_Po_Detail = data?.getPoById?.data;
  useEffect(() => {
    if (Accepted_Ppd_Po_Detail) {
      Accepted_Ppd_Po_Detail?.deliveryData?.forEach((item: any) => {
        if (item?.deliveryAddress?.country) {
          const selectedCountryData: any = countries?.find(
            (country) => country.name === item?.deliveryAddress?.country
          );
          setSelectedStates(
            selectedCountryData ? selectedCountryData.states : []
          );
          getCities(
            item?.deliveryAddress?.state,
            item?.deliveryAddress?.country
          );
        }
      });
    }
  }, [Accepted_Ppd_Po_Detail]);
  useEffect(() => {
    if (Accepted_Ppd_Po_Detail?.isBST) {
      setInitialValues((prev) => ({
        ...prev,

        addressLine1: Accepted_Ppd_Po_Detail?.pickupAddress?.addressLine1,
        addressLine2: Accepted_Ppd_Po_Detail?.pickupAddress?.addressLine2,
        country: Accepted_Ppd_Po_Detail?.pickupAddress?.country,
        state: Accepted_Ppd_Po_Detail?.pickupAddress?.state,
        zipCode: Accepted_Ppd_Po_Detail?.pickupAddress?.zipCode,
        city: Accepted_Ppd_Po_Detail?.pickupAddress?.city,
        deliveryAddress: {
          addressLine1:
            Accepted_Ppd_Po_Detail?.deliveryAddress?.[0]?.addressLine1,
          addressLine2:
            Accepted_Ppd_Po_Detail?.deliveryAddress?.[0]?.addressLine2,
          country: Accepted_Ppd_Po_Detail?.deliveryAddress?.[0]?.country,
          state: Accepted_Ppd_Po_Detail?.deliveryAddress?.[0]?.state,
          zipCode: Accepted_Ppd_Po_Detail?.deliveryAddress?.[0]?.zipCode,
          city: Accepted_Ppd_Po_Detail?.deliveryAddress?.[0]?.city,
        },
      }));
    }
  }, [Accepted_Ppd_Po_Detail]);
  return (
    <Spinner show={loading}>
      <>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          onSubmit={(values) => {
            //
          }}
        >
          {({
            values,
            errors,
            handleBlur,
            setFieldValue,
            touched,

            handleChange,
            handleSubmit,
            /* and other goodies */
          }) => (
            <>
              <form onSubmit={handleSubmit} className="p-2">
                <div className="table-tabs rounded rf-det-container position-relative mt-2">
                  <div className="d-flex justify-content-between detail-top-box2 ms-2">
                    <div
                      className="d-flex align-items-center cursor-pointer back-arrow-container"
                      onClick={() => router.back()}
                    >
                      <i
                        className="fa fa-angle-left back-arrow"
                        style={{
                          fontSize: '25px',
                          marginRight: '10px',
                          color: '010101',
                        }}
                        aria-hidden="true"
                      ></i>
                      <h5 className="back-button m-0">Purchase Order</h5>
                    </div>
                  </div>
                  <div className="p-2">
                    <div>
                      <h2 className="table-title1 mt-2 mb-5 text-center font-size-24">
                        Purchase Order
                      </h2>
                      <img
                        src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                        alt="WTX Logo"
                        className="purchase-order-img"
                      />
                    </div>
                    <div className="container max-width-none">
                      <div className="row">
                        <div className="col-lg-4">
                          <div className="w-100">
                            <h2 className="table-title1 mt-n-15 mt-5 p-0">
                              Purchase Order
                            </h2>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">PO ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                     {Accepted_Ppd_Po_Detail?.id}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">PO Date</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {' '}
                                    {moment(
                                      Accepted_Ppd_Po_Detail?.ppdPo?.date
                                    ).format('D-MMM-YY, HH:mm')}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">RFQ ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                     {Accepted_Ppd_Po_Detail?.transxPo?.rfqId}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Quote ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {' '}
                                    {Accepted_Ppd_Po_Detail?.transxPo?.quoteId}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-lg-4">
                          <div className="mt-n-15">
                            <h2 className="table-title1 p-0">To</h2>
                            <p className="tit-7 m-0">
                              {' '}
                              {Accepted_Ppd_Po_Detail?.transx?.businessName ||
                                'N/A'}
                            </p>
                            {` ${
                              Accepted_Ppd_Po_Detail?.transx?.address
                                ?.addressLine1 ?? ''
                            } ${
                              Accepted_Ppd_Po_Detail?.transx?.address
                                ?.addressLine2 ?? ''
                            }, ${
                              Accepted_Ppd_Po_Detail?.transx?.address?.city ??
                              ''
                            }, ${
                              Accepted_Ppd_Po_Detail?.transx?.address?.state ??
                              ''
                            }, ${
                              Accepted_Ppd_Po_Detail?.transx?.address
                                ?.zipCode ?? ''
                            }, ${
                              Accepted_Ppd_Po_Detail?.transx?.address
                                ?.country ?? ''
                            }`}
                          </div>
                          <div className="w-100">
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {' '}
                                    {Accepted_Ppd_Po_Detail?.transx?.phone ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Email Address</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {' '}
                                    {Accepted_Ppd_Po_Detail?.transx?.email ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-lg-4">
                          <div className="mt-n-15">
                            <h2 className="table-title1 p-0">From</h2>
                            <p className="tit-7 m-0">
                              {Accepted_Ppd_Po_Detail?.buyer?.fullName || 'N/A'}
                            </p>
                            <p className="tit-7 m-0 mb-3 mt-1">
                              {` ${
                                Accepted_Ppd_Po_Detail?.buyer?.address
                                  ?.addressLine1 ?? ''
                              } ${
                                Accepted_Ppd_Po_Detail?.buyer?.address
                                  ?.addressLine2 ?? ''
                              }, ${
                                Accepted_Ppd_Po_Detail?.buyer?.address?.city ??
                                ''
                              }, ${
                                Accepted_Ppd_Po_Detail?.buyer?.address?.state ??
                                ''
                              }, ${
                                Accepted_Ppd_Po_Detail?.buyer?.address
                                  ?.zipCode ?? ''
                              }, ${
                                Accepted_Ppd_Po_Detail?.buyer?.address
                                  ?.country ?? ''
                              }`}
                            </p>
                          </div>
                          <div className="w-100">
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {Accepted_Ppd_Po_Detail?.buyer?.phone ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Email Address</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {Accepted_Ppd_Po_Detail?.buyer?.email ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-4 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">Sr.No</h2>
                  <p className="tit-8 m-0">01</p>
                </div>
              </div>
              <div className="col-4 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">Product Name</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Ppd_Po_Detail?.item?.name || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div> */}
                    {Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.length >
                      0 && <h4 className="mt-4">Raw Material Required</h4>}

                    {Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.length >
                      0 &&
                      Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.map(
                        (item: any, index: any) => {
                          return (
                            <>
                              <div className="container max-width-none mt-7">
                                <div className="row">
                                  <div className="d-flex align-content-center gap-4">
                                    <div>
                                      <h2 className="table-title1 p-0">
                                        {item?.name || 'N/A'} {item?.quantity}{' '}
                                        {item?.unit}
                                      </h2>
                                    </div>
                                    <div>
                                      {item?.sellerPoId === null ? (
                                        <button
                                          key={item?.name}
                                          onClick={() => {
                                            setShowPoPopup(true);
                                            setProductIndex(index);
                                            setProductName(item?.name);
                                          }}
                                          style={{ marginLeft: '10px' }}
                                        >
                                          Connect
                                        </button>
                                      ) : item?.sellerPoId ? (
                                        <p className="table-title1 p-0">
                                          - Sub Po {item?.sellerPoId} ,
                                          Seller- {item?.seller} , Status -{' '}
                                          {item?.orderStatus}
                                        </p>
                                      ) : (
                                        ''
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          );
                        }
                      )}
                    {!Accepted_Ppd_Po_Detail?.isBST && (
                      <>
                        <label
                          htmlFor="textarea-input"
                          className="form-big-label mt-5"
                        >
                          Sub Order Details
                        </label>
                        {Accepted_Ppd_Po_Detail?.additionalDetails?.map(
                          (item: any, index: number) => {
                            return (
                              <>
                                {item?.id && (
                                  <SubOrderDetails
                                    subOrderId={item?.id}
                                    productName={item?.item?.name}
                                    pickUpAddress={item?.pickupAddress}
                                    deliveryAddress={item?.deliveryAddress?.[0]}
                                    packagingDetails={item?.packageDimensions}
                                    estimatedDeliveryTime={item?.estimateTime}
                                    overallEstimatedPrice={item?.estimatePrice}
                                  />
                                )}
                              </>
                            );
                          }
                        )}
                      </>
                    )}
                    {Accepted_Ppd_Po_Detail?.isBST && (
                      <SellerShipmentDetail
                        values={values}
                        errors={errors}
                        touched={touched}
                        handleChange={handleChange}
                        setFieldValue={setFieldValue}
                        handleBlur={handleBlur}
                        setInitialValues={setInitialValues}
                        initialValue={initialValues}
                        ID="transx"
                      />
                    )}

                    {!Accepted_Ppd_Po_Detail?.isBST && (
                      <div className="row">
                        <div className="col-12 col-md-12 col-lg-12 mt-3">
                          <div className="row mb-2">
                            <div className="">
                              <h5 className="mt-5">Delivery Data</h5>
                              <div>
                                {Accepted_Ppd_Po_Detail?.deliveryData?.map(
                                  (data: any, index: number) => (
                                    <div key={index}>
                                      <div className="mb-3">
                                        <input
                                          type="text"
                                          className="form-control"
                                          disabled
                                          id={`addressLine1-${index}`} // Unique ID for each input field
                                          placeholder="Address Line 1"
                                          value={
                                            data.deliveryAddress.addressLine1 ||
                                            ''
                                          }
                                        />
                                      </div>
                                      <div className="mb-3 custom-select-dropdown">
                                        <input
                                          type="text"
                                          className="form-control"
                                          disabled
                                          placeholder="Address Line 2"
                                          value={
                                            data.deliveryAddress.addressLine2 ||
                                            ''
                                          }
                                        />
                                      </div>
                                      <div className="mb-3 custom-select-dropdown">
                                        <select
                                          className="form-control"
                                          disabled
                                          value={
                                            data.deliveryAddress.country || ''
                                          }
                                        >
                                          <option value="">
                                            Select Country
                                          </option>
                                          {countries?.map((country, idx) => (
                                            <option
                                              key={idx}
                                              value={country.name}
                                            >
                                              {country.name}
                                            </option>
                                          ))}
                                        </select>
                                      </div>

                                      {/* State Dropdown */}
                                      <div className="mb-3 custom-select-dropdown">
                                        <select
                                          className="form-control"
                                          disabled
                                          value={
                                            data.deliveryAddress.state || ''
                                          }
                                        >
                                          <option value="">Select State</option>
                                          {selectedStates?.map(
                                            (state: any, idx) => (
                                              <option
                                                key={idx}
                                                value={state?.name}
                                              >
                                                {state?.name}
                                              </option>
                                            )
                                          )}
                                        </select>
                                      </div>

                                      {/* City Dropdown */}
                                      <div className="mb-3">
                                        <select
                                          className="form-control"
                                          disabled
                                          value={
                                            data.deliveryAddress.city || ''
                                          }
                                        >
                                          <option value="">Select City</option>
                                          {selectedCities?.map(
                                            (city: any, idx) => (
                                              <option key={idx} value={city}>
                                                {city}
                                              </option>
                                            )
                                          )}
                                        </select>
                                      </div>

                                      {/* Zip Code Input */}
                                      <div className="mb-3">
                                        <input
                                          type="text"
                                          className="form-control"
                                          disabled
                                          placeholder="Zip Code"
                                          value={
                                            data.deliveryAddress.zipCode || ''
                                          }
                                        />
                                      </div>
                                      {/* Package Dimensions Inputs */}

                                      <div className="row align-items-center mb-3 dimensions_section position-relative">
                                        <div className="col-md-6">
                                          <label
                                            htmlFor="dimension"
                                            className="py-2"
                                          >
                                            Dimension (L x W x H Per Box)
                                          </label>
                                          <div className="d-flex ">
                                            <div className="d-flex align-items-center input-group me-1">
                                              <label
                                                htmlFor="length"
                                                className="me-2"
                                              >
                                                Length
                                              </label>
                                              <input
                                                type="number"
                                                id="length"
                                                className="form-control "
                                                placeholder="Length"
                                                disabled
                                                value={
                                                  data?.PackageDimesions
                                                    ?.length || ''
                                                }
                                              />
                                            </div>
                                            <div className="d-flex align-items-center input-group me-1">
                                              <label
                                                htmlFor="width"
                                                className="me-2"
                                              >
                                                Width
                                              </label>
                                              <input
                                                type="number"
                                                id="width"
                                                className="form-control"
                                                placeholder="Width"
                                                disabled
                                                value={
                                                  data?.PackageDimesions
                                                    ?.width || ''
                                                }
                                              />
                                            </div>
                                            <div className="d-flex align-items-center input-group me-1">
                                              <label
                                                htmlFor="height"
                                                className="me-2"
                                              >
                                                Height
                                              </label>
                                              <input
                                                type="number"
                                                id="height"
                                                className="form-control"
                                                placeholder="Height"
                                                disabled
                                                value={
                                                  data?.PackageDimesions
                                                    ?.height || ''
                                                }
                                              />
                                            </div>
                                            <select
                                              className="input-group-text dropdown_small_screen"
                                              id="measurementUnit"
                                              value={
                                                data?.PackageDimesions
                                                  ?.measurementUnit || ''
                                              }
                                              disabled
                                            >
                                              <option value="">Select</option>
                                              <option value="centimeter">
                                                CM
                                              </option>
                                              <option value="inch">INCH</option>
                                            </select>
                                          </div>
                                        </div>
                                        <div className="col-md-5 d-flex justify-items-evenly">
                                          <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                                            <label
                                              htmlFor="weight-div"
                                              className="py-2"
                                            >
                                              Weight (Per Box)
                                            </label>
                                            <div
                                              id="weight-div"
                                              className="d-flex flex-row"
                                            >
                                              <input
                                                type="number"
                                                id="weight"
                                                disabled
                                                className="form-control me-2 w-50"
                                                placeholder=""
                                                value={
                                                  data?.PackageDimesions
                                                    ?.weight || ''
                                                }
                                              />
                                              <select
                                                className="input-group-text dropdown_small_screen"
                                                id="unit"
                                                value={
                                                  data?.PackageDimesions
                                                    ?.unit || ''
                                                }
                                                disabled
                                              >
                                                <option value="">Select</option>
                                                <option value="ounce">
                                                  OUNCE
                                                </option>
                                                <option value="pound">
                                                  POUND
                                                </option>
                                                <option value="gram">
                                                  GRAM
                                                </option>
                                                <option value="kilogram">
                                                  KG
                                                </option>
                                              </select>
                                            </div>
                                          </div>
                                          <div className="col-lg-6">
                                            <label
                                              htmlFor="boxes"
                                              className="py-2"
                                            >
                                               Number of Boxes
                                            </label>
                                            <input
                                              type="number"
                                              id="boxes"
                                              className="form-control"
                                              disabled
                                              value={
                                                data?.PackageDimesions
                                                  ?.boxCount || ''
                                              }
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className=" max-width-none mt-7">
                      <div className="row">
                        {/* <div className="col-12">
                          <h2 className="table-title1 p-0 mt-n-15">
                            Billing Details
                          </h2>
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-25">
                              <div className="col-6">
                                <p className="tit-8">Overall Amount Paid*:</p>
                              </div>
                              <div className="col-6">
                                <p className="tit-7 d-flex justify-content-end">
                                  {' '}
                                  {formatDecimalPrice(
                                    Accepted_Ppd_Po_Detail?.total
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-25">
                              <div className="col-6">
                                <p className="tit-8">Total Amount (In Words)</p>
                              </div>
                              <div className="col-6 d-flex justify-content-end">
                                <p className="tit-7 text-right">
                                  {Accepted_Ppd_Po_Detail?.total &&
                                    convertAmountToWords(
                                      Accepted_Ppd_Po_Detail?.total
                                    )}{' '}
                                  only
                                </p>
                              </div>
                            </div>
                          </div>
                        </div> */}
                        {/* Price Breakdown */}
                        <PriceBreakDownCard
                          orderType="primary"
                          IntegrityTracker={
                            Accepted_Ppd_Po_Detail?.integrityTracker
                          }
                          TrackerFee={Accepted_Ppd_Po_Detail?.trackerFee}
                          platformFee={Accepted_Ppd_Po_Detail?.paymentFees}
                          trackerCost={
                            Accepted_Ppd_Po_Detail?.trackerData?.trackerCost
                          }
                          total={Accepted_Ppd_Po_Detail?.total}
                          orderAmoount={Accepted_Ppd_Po_Detail?.subTotal}
                        />
                      </div>
                    </div>
                    <div className="container max-width-none mt-7">
                      <div className="row">
                        <div className="col-lg-4">
                          <div className="w-100">
                            <h2 className="table-title1 mt-n-15 p-0">
                              Payment Details
                            </h2>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Payment Terms</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7 mt-1">Full Payment</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Payment Method</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7 mt-1">
                                    {' '}
                                    {Accepted_Ppd_Po_Detail?.paymentMethod
                                      ? Accepted_Ppd_Po_Detail?.paymentMethod
                                      : 'Online'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="container max-width-none">
                      <div className="row">
                        <h2 className="table-title1 mt-5 p-0">
                          Packaging Requirements and Additional Notes:
                        </h2>
                        <p className="tit-8 mt-n-15 mt-3">
                          {(Accepted_Ppd_Po_Detail?.transxNotes &&
                            parse(Accepted_Ppd_Po_Detail?.transxNotes)) ||
                            'N/A'}
                        </p>
                        <br />
                        <div className="d-flex flex-row gap-4 cursor-pointer flex-wrap mt-7">
                          {Accepted_Ppd_Po_Detail?.ppdAttachments?.map(
                            (media: any, i: any) => (
                              <div key={i} className="mb-6">
                                {media?.type === 'image' ? (
                                  <div className="position-relative ">
                                    <a href={media?.url} target="_blank">
                                      <img
                                        alt="docx"
                                        src={media?.url}
                                        height={100}
                                        width={100}
                                        style={{
                                          cursor: 'pointer',
                                          objectFit: 'cover',
                                          borderRadius: 7,
                                        }}
                                      />
                                    </a>
                                  </div>
                                ) : media?.type === 'video' ? (
                                  <div className="h-100  image-container1 d-flex rfq-details2">
                                    <div className="d-block">
                                      <a
                                        href={media?.url}
                                        target="_blank"
                                        className="d-flex gap-2 mx-2 position-relative rounded-2 text-dark  overflow-auto "
                                        key={i}
                                      >
                                        <video
                                          autoPlay
                                          muted
                                          loop
                                          className="d-block object-fit-contain w-auto company_profile_images"
                                          height={100}
                                          style={{
                                            cursor: 'pointer',
                                            borderRadius: 7,
                                          }}
                                        >
                                          <source
                                            src={media?.url}
                                            type="video/mp4"
                                          />
                                        </video>
                                      </a>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="position-relative ">
                                    <a href={media?.url} target="_blank">
                                      <img
                                        alt="docx"
                                        src={
                                          'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                        }
                                        height={100}
                                        width={100}
                                        style={{
                                          cursor: 'pointer',
                                          objectFit: 'contain',
                                          borderRadius: 7,
                                        }}
                                      />
                                    </a>
                                  </div>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="container max-width-none">
                      <div className="row">
                        {Accepted_Ppd_Po_Detail?.deliveryAddress?.map(
                          (item: any, index: any) => {
                            return (
                              <>
                                <div className="col-lg-4">
                                  <div className="w-100">
                                    <h2 className="table-title1 mt-n-15 mt-5 p-0">
                                      Delivery Address {index + 1}
                                    </h2>
                                    <div className="d-flex align-items-center info-item1">
                                      <div className="row w-100">
                                        <div className="col-4">
                                          <p className="tit-8">Name</p>
                                        </div>
                                        <div className="col-8">
                                          <p className="tit-7">
                                            {Accepted_Ppd_Po_Detail?.buyer
                                              ?.fullName || 'N/A'}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                    <p className="tit-7 mt-n-15 mt-1">
                                      {item?.addressLine1 || 'N/A'},
                                      {item?.addressLine2 || 'N/A'},
                                      {item?.city || 'N/A'},
                                      {item?.state || 'N/A'},
                                      {item?.zipCode || 'N/A'},
                                      {item?.country || 'N/A'}
                                    </p>
                                    <div className="d-flex align-items-center info-item1">
                                      <div className="row w-100">
                                        <div className="col-4">
                                          <p className="tit-8">Phone Number</p>
                                        </div>
                                        <div className="col-8">
                                          <p className="tit-7">
                                            {' '}
                                            {Accepted_Ppd_Po_Detail?.buyer
                                              ?.phone || 'N/A'}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>
                  {showPoPopUp && (
                    <PoModal
                      onClose={() => setShowPoPopup(false)}
                      productIndex={productIndex?.toString()}
                      productName={productName}
                      SellerPoId={Accepted_Ppd_Po_Detail?.ppdPo?.poId}
                      OrderList={OrderList?.searchOrders?.items}
                    />
                  )}
                </div>
              </form>
            </>
          )}
        </Formik>
      </>
    </Spinner>
  );
}
