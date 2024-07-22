'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import moment from 'moment';
import parse from 'html-react-parser';
import toast from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';

// Static Imports
import { convertAmountToWords } from '../../../../components/number-converter/page';
import {
  GET_RFQ_VIEW_DETAIL,
  GET_USER_DATA,
  VIEW_RFQ_ORDER_HISTORY,
} from '../../../../graphql/queries/index';
import {
  SEND_QUOTE_BY_PPD,
  UPDATE_QUOTE_BY_PPD,
} from '../../../../graphql/mutation/query/index';
import Filters from '../../../../components/modal/view-full-screen';

import './style.css';

const RFQDetails = (props: any) => {
  const { params } = props;
  const [isloading, setisLoading] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [sendQuotation] = useMutation(SEND_QUOTE_BY_PPD);
  const [updateQuotaion] = useMutation(UPDATE_QUOTE_BY_PPD);
  const [open1, setOpen1] = useState<boolean>(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [overAllPrice, setOverallPrice] = useState<any>(0);
  const [estimateTime, setEstimateTime] = useState<any>(0);
  const [overAllPriceOpenRFQ, setOverallPriceOpenRFQ] = useState<any>(0);
  const [estimateTimeOpenRFQ, setEstimateTimeOpenRFQ] = useState<any>(0);
  const [UpdatedEstimateTime, setUpdatedEstimateTime] = useState<any>(0);
  const [UpdateAdditionalData, setUpdateAdditionalData] = useState<any>(0);
  const [negotiation, setNegotiation] = useState<boolean>(true);

  const userId = window.localStorage.getItem('userId');

  const [additionalData, setAdditionalData] = useState<any>('');

  const router = useRouter();

  const OpenStatus = params.id.includes('open');

  const truncateText = (text: string, wordLimit: number) => {
    const words = text?.split(' ');
    if (words?.length > wordLimit) {
      return words?.slice(0, wordLimit)?.join(' ') + '...';
    }
    return text;
  };

  const ids =
    params?.id === `invited-${params?.id?.split('-')[1]}`
      ? params?.id.split('-')[1]
      : params?.id.includes('applied')
      ? params?.id.split('-')[1]
      : params?.id.includes('cancel')
      ? params?.id.split('-')[1]
      : params?.id.split('-')[2];

  const { data, loading } = useQuery(GET_RFQ_VIEW_DETAIL, {
    variables: {
      input: {
        id: ids,
        type: OpenStatus === true ? false : true,
      },
    },
    errorPolicy: 'all',
  });

  const {
    data: acceptedData,
    loading: isLoading,
    error: isError,
  } = useQuery(VIEW_RFQ_ORDER_HISTORY, {
    variables: {
      viewOrderHistoryId: ids,
    },
    errorPolicy: 'all',
  });

  const {
    data: userData,
    loading: userLoading,
    error: userError,
  } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
    errorPolicy: 'all',
  });

  const handleNavToMessage = () => {
    router.push('/app/message');
  };
  const updateRFQHandler = async () => {
    setisLoading(true);
    try {
      const { data: successRfq } = await updateQuotaion({
        variables: {
          input: {
            overallPrice: Number(overAllPrice),
            openRFQPPDId: data?.getRfqViewDetail?.data?.id,
            id: data?.getRfqViewDetail?.data?.quoteId,
            furtherNegotiationPossible: negotiation === true ? true : false,
            estimatedDeliveryTime: [Number(UpdatedEstimateTime)],
            additionalNotes: UpdateAdditionalData,
          },
        },
      });
      if (successRfq?.updateQuotation?.success) {
        toast.success('Quote Updated Successfully');
        window.location.href = '/app/rfq';
      } else {
        toast.error(successRfq?.updateQuotation?.message);
      }
      setisLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setisLoading(false);
    }
  };
  const acceptRFQHandler = async () => {
    setisLoading(true);
    if (overAllPriceOpenRFQ === 0 || overAllPriceOpenRFQ === '') {
      toast.error('Please add over all estimated price.');
      return;
    } else if (estimateTimeOpenRFQ === 0 || estimateTimeOpenRFQ === '') {
      toast.error('Please add estimated delivery time (Days).');
      return;
    }
    console.log('negotiation', negotiation);

    try {
      const { data: successRfq } = await sendQuotation({
        variables: {
          input: {
            overallPrice: Number(overAllPriceOpenRFQ),
            openRFQPPDId: data?.getRfqViewDetail?.data?.id,
            furtherNegotiationPossible:negotiation === true ? true : false,
            estimatedDeliveryTime: [Number(estimateTimeOpenRFQ)],
            additionalNotes: additionalData,
          },
        },
      });
      if (successRfq?.sendQuotation?.success) {
        toast.success('Quote Send Successfully');
        window.location.href = '/app/rfq';
      } else {
        toast.error(successRfq?.sendQuotation?.message);
      }
      setisLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setisLoading(false);
    }
  };
  useEffect(() => {
    if (data?.getRfqViewDetail?.data) {
      setOverallPrice(data?.getRfqViewDetail?.data?.overallPrice);
      setEstimateTime(data?.getRfqViewDetail?.data?.estimateTime);
      setUpdatedEstimateTime(
        data?.getRfqViewDetail?.data?.estimatedDeliveryTime
          ? data?.getRfqViewDetail?.data?.estimatedDeliveryTime[0]
          : ''
      );
      setNegotiation(data?.getRfqViewDetail?.data?.furtherNegotiationPossible);
      setUpdateAdditionalData(
        data?.getRfqViewDetail?.data?.quoteAdditionalNotes
      );
    }
  }, [data]);
  return (
    <div className="table-tabs rounded rf-det-container">
      <div
        className={`${
          params?.id === `invited-${ids}` ? '' : 'd-flex'
        }  justify-content-between detail-top-box`}
      >
        <div
          className={`${
            params?.id === `invited-${ids}` ? '' : 'd-flex'
          }  align-items-center back-arrow-container mt-1 mb-1`}
        >
          {params?.id === `invited-${ids}` ? (
            ''
          ) : (
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
          )}

          <h5
            className="back-button m-0 cursor-pointer"
            onClick={() => router.back()}
          >
            {params?.id === `open-rfq-${ids}` ? 'Open RFQ' : ''}
          </h5>
          {params?.id === `invited-${ids}` && (
            <>
              <div className="d-flex flex-grow-1 justify-content-between align-items-center">
                <div
                  className={`${
                    params?.id === `invited-${ids}` ? 'd-flex' : ''
                  }  align-items-center cursor-pointer back-arrow-container mt-1 mb-1`}
                >
                  <i
                    className="fa fa-angle-left back-arrow"
                    style={{
                      fontSize: '25px',
                      marginRight: '10px',
                      color: '#010101',
                    }}
                    aria-hidden="true"
                    onClick={() => router.back()}
                  ></i>
                  <h5 className="back-button m-0">
                    {params?.id === `invited-${ids}`
                      ? 'On Going Discussion'
                      : ''}
                  </h5>
                </div>

                <div className="d-flex mr-3 text-right align-items-center">
                  <p className="m-0 add_package_div_css me-3">
                    Current Bid: {data?.getRfqViewDetail?.data?.currentBids}
                  </p>
                  {
                    data?.getRfqViewDetail?.data?.changeRequest!==null &&  <button
                    className="btn-assign btn-sm me-3"
                    onClick={() => setEdit(true)}
                  >
                    Update Quote
                  </button>
                  }
                 
                  <button
                    className="add-vehicle-update-btn btn-sm"
                    onClick={handleNavToMessage}
                  >
                    Message
                  </button>
                </div>
              </div>
            </>
          )}
          <h5
            className="back-button m-0 cursor-pointer"
            onClick={() => router.back()}
          >
            {params?.id === `applied-${ids}` ? 'Accepted' : ''}
          </h5>
          <h5
            className="back-button m-0 cursor-pointer"
            onClick={() => router.back()}
          >
            {params?.id === `cancel-${ids}` ? 'Cancelled' : ''}
          </h5>
        </div>
      </div>

      {/* OPEN */}
      {params?.id == `open-rfq-${ids}` && (
        <Spinner show={loading}>
          <>
            <div className="mt-3 mb-3">
              <h4>RFQ Details</h4>
            </div>

            <div className="mt-5 rfq-details2">
              <div className="h-100 image-container1 d-flex">
                <img
                  onError={({ currentTarget }) => {
                    currentTarget.onerror = null; // prevents looping
                    currentTarget.src =
                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                  }}
                  src={
                    data?.getRfqViewDetail?.data?.productImage ||
                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                  }
                  className="p-image1"
                  alt="product"
                />
              </div>

              <hr />

              <div className="container-fluid mx-auto d-block">
                <div className="row">
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="titles-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.id}
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Quotation ID</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.quoteId}
                          </p>
                        </div>
                      </div>
                    </div> */}
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.productName}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 ">
                        <div className="col-4">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.category}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Sub-Category</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.subCategory}
                          </p>
                        </div>
                      </div>
                    </div>

                    <h2 className="table-title1 mt-4">Other Details</h2>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Posted On</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {moment(
                              data?.getRfqViewDetail?.data?.createdAt
                            ).format('MM/DD/YYYY')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Delivery Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Pickup Location</p>
                        </div>

                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.pickUpAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Drop Location</p>
                        </div>
                        <div className="col-8"></div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 1</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 2</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 3</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div> */}
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Packaging details</h2>
                    {data?.getRfqViewDetail?.data?.packageDimensions.length > 0
                      ? data?.getRfqViewDetail?.data?.packageDimensions?.map(
                          (items: any, idx: number) => (
                            <div className="d-flex align-items-center info-item1 mb-3">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">
                                    {items?.length || 0} x {items?.width || 0} x{' '}
                                    {items?.height || 0}{' '}
                                    {items?.measurementUnit || 'cm'} (
                                    {items?.weight || 0} {items?.unit || 'kg'})
                                  </p>
                                </div>
                                <div className="col-8">
                                  <p className="titles-7 text-end">
                                    {items?.boxCount}{' '}
                                    {items?.boxCount > 1 ? 'Boxes' : 'Box'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )
                        )
                      : null}
                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">22 x 15 x 45 cm</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {
                              data?.getRfqViewDetail?.data?.packageDimensions[0]
                                ?.boxCount
                            }{' '}
                            Box
                          </p>
                        </div>
                      </div>
                    </div> */}

                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Total Weight</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {
                              data?.getRfqViewDetail?.data?.packageDimensions[0]
                                ?.weight
                            }{' '}
                            Kg
                          </p>
                        </div>
                      </div>
                    </div> */}

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Delivery Time</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {data?.getRfqViewDetail?.data?.estimateTime}{' '}
                            {data?.getRfqViewDetail?.data?.estimateTime > 1
                              ? 'Days'
                              : 'Day'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Order Quantity</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {data?.getRfqViewDetail?.data?.quantity}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Quatation Send By</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {' '}
                            {moment(
                              data?.getRfqViewDetail?.data?.expiryDate
                            ).format('MM/DD/YYYY')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-5">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Amount</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            ${data?.getRfqViewDetail?.data?.expectedPrice}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="container-fluid mt-5">
                <div className="row align-items-center">
                  <div className="col-md-12 col-xs-12">
                    <div className="d-flex justify-content-between align-items-center mb-0 fw-bold text-dark">
                      Packaging Requirements and additional notes
                      <button
                        className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                        onClick={() => setOpen(true)}
                        disabled={
                          data?.getRfqViewDetail?.data?.additionalNotes
                            ?.length < 300
                        }
                      >
                        View on Full Screen
                      </button>
                    </div>
                    <div className="note-parse-html">
                      {(data?.getRfqViewDetail?.data?.additionalNotes &&
                        parse(data?.getRfqViewDetail?.data?.additionalNotes)) ||
                        'N/A'}
                    </div>
                  </div>
                  {/* <div className="col-md-3 col-xs-12 text-md-end text-sm-unset">
                   
                  </div> */}
                </div>
                <div className="row">
                  <div className="col-12">
                    <p>{data?.getRfqViewDetail?.data?.quoteAdditionalNotes}</p>
                  </div>
                </div>
              </div>

              <div className="container-fluid ps-3 pe-3">
                <div className="row">
                  <h5 className="mt-4 ps-3 text-dark fw-bold">User Details</h5>
                  <hr className="onDiscuss-hr" />
                </div>

                <div className="container ">
                  <div className="row">
                    <div className="col-xs-12 col-md-8 col-sm-12">
                      <div className="row">
                        <div className="col-md-6 col-xs-12 ps-0">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Full Name</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.buyerName}
                            </p>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Name</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.businessName}
                            </p>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Joined WorldTradeX</p>
                            <p className="fw-bold text-dark">
                              {moment(
                                data?.getRfqViewDetail?.data?.since
                              ).format('YYYY')}
                            </p>
                          </div>
                        </div>

                        <div className="col-md-6 col-xs-12 user-right">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Contact No.</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.phoneNo}
                            </p>
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Type</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.businessType}
                            </p>
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>Avg orders/year</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.ordersPerYear}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ps-3">
                  <h5 className="mt-4 text-dark fw-bold">
                    Enter details for Quote
                  </h5>
                  <hr className="onDiscuss-hr" />
                </div>

                <div className="container">
                  <div className="row">
                    <div className="col-md-5 col-xs-12">
                      <div className="mb-3">
                        <h6 className="fw-bold">Over all Estimated Price</h6>
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          onChange={(e) =>
                            setOverallPriceOpenRFQ(e.target.value)
                          }
                        />
                      </div>
                      <h6 className="fw-bold">
                        Estimated Delivery Time (Days)
                      </h6>

                      {/* <div className="mb-3">
                        <label
                          htmlFor="exampleFormControlInput1"
                          className="form-label"
                        >
                          For Address 1
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          defaultValue="10 Days"
                        />
                      </div>

                      <div className="mb-3">
                        <label
                          htmlFor="exampleFormControlInput1"
                          className="form-label"
                        >
                          For Address 2
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          defaultValue="10 Days"
                        />
                      </div> */}

                      <div className="mb-3">
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          onChange={(e) =>
                            setEstimateTimeOpenRFQ(e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ps-3">
                  <h6 className="fw-bold">Additional notes</h6>
                  <textarea
                    className="form-control addition-info-textarea mb-3"
                    id="exampleFormControlInput1"
                    value={additionalData}
                    onChange={(e) => setAdditionalData(e.target.value)}
                  />
                </div>
                <div className="container mt-3">
                  <div className="row ps-3">
                    <h6 className="fw-bold">
                      Further Negotiation Possible
                      {/* <span className="form-label-required">*</span> */}
                    </h6>
                    <div className="mb-3">
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="further_negotiable"
                          id="inlineRadio1"
                          defaultChecked={negotiation === true ? true : false} // Check if the value matches 'No'
                          onClick={(e: any) => setNegotiation(e.target.checked)}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          Yes
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="further_negotiable"
                          id="inlineRadio2"
                          defaultChecked={negotiation === true ? true : false} // Check if the value matches 'No'
                          onClick={(e: any) => setNegotiation(!e.target.checked)}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          No
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="container mt-3">
                  <div className="row">
                    <div className="col-md-3 col-xs-12">
                      <button
                        className="btn-internal-5 w-100 mt-5 fs-6"
                        onClick={acceptRFQHandler}
                      >
                        Submit Quote
                      </button>
                    </div>
                  </div>
                </div>

                {params?.id === 'cancel' ? (
                  <div className="mb-3">
                    <h2 className="table-title1 mt-4">Cancellation Reason</h2>
                    <p className="tit-8">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Vivamus at arcu dignissim, tempus nulla mollis, suscipit
                      libero. Aliquam ipsum neque, vehicula id purus ut,
                      vehicula porttitor eros. Nunc at sem{' '}
                    </p>
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>
          </>
        </Spinner>
      )}

      {/* ON GOING DISCUSSION */}
      {params?.id == `invited-${ids}` && (
        <Spinner show={loading}>
          <>
            <div className="mt-3 mb-3">
              <h4>RFQ Details</h4>
            </div>

            <div className="mt-5 rfq-details2">
              <div className="h-100 image-container1 d-flex">
                <img
                  onError={({ currentTarget }) => {
                    currentTarget.onerror = null; // prevents looping
                    currentTarget.src =
                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                  }}
                  src={
                    data?.getRfqViewDetail?.data?.productImage ||
                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                  }
                  className="p-image1"
                  alt="product"
                />
              </div>

              <hr />

              <div className="container-fluid mx-auto d-block">
                <div className="row">
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="titles-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.id}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Quotation ID</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.quoteId}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.productName}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 ">
                        <div className="col-4">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.category}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Sub-Category</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.subCategory}
                          </p>
                        </div>
                      </div>
                    </div>

                    <h2 className="table-title1 mt-4">Other Details</h2>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Posted On</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {moment(
                              data?.getRfqViewDetail?.data?.createdAt
                            ).format('MM/DD/YYYY')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Delivery Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Pickup Location</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Drop Location</p>
                        </div>
                        <div className="col-8"></div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 1</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 2</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 3</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div> */}
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Packaging details</h2>

                    {data?.getRfqViewDetail?.data?.packageDimensions.length > 0
                      ? data?.getRfqViewDetail?.data?.packageDimensions?.map(
                          (items: any, idx: number) => (
                            <div className="d-flex align-items-center info-item1 mb-3">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">
                                    {items?.length || 0} x {items?.width || 0} x{' '}
                                    {items?.height || 0}{' '}
                                    {items?.measurementUnit || 'cm'} (
                                    {items?.weight || 0} {items?.unit || 'kg'})
                                  </p>
                                </div>
                                <div className="col-8">
                                  <p className="titles-7 text-end">
                                    {items?.boxCount}{' '}
                                    {items?.boxCount > 1 ? 'Boxes' : 'Box'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )
                        )
                      : null}

                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">22 x 15 x 45 cm</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {
                              data?.getRfqViewDetail?.data?.packageDimensions[0]
                                ?.boxCount
                            }{' '}
                            Box
                          </p>
                        </div>
                      </div>
                    </div> */}
                    {/* 
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Total Weight</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {
                              data?.getRfqViewDetail?.data?.packageDimensions[0]
                                ?.weight
                            }{' '}
                            Kg
                          </p>
                        </div>
                      </div>
                    </div> */}

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Delivery Time</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {data?.getRfqViewDetail?.data?.estimateTime}{' '}
                            {data?.getRfqViewDetail?.data?.estimateTime > 1
                              ? 'Days'
                              : 'Day'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Order Quantity</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {data?.getRfqViewDetail?.data?.quantity}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Quatation Send By</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {moment(
                              data?.getRfqViewDetail?.data?.expiryDate
                            ).format('MM/DD/YYYY')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-5">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Amount</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            ${data?.getRfqViewDetail?.data?.expectedPrice}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="container-fluid mt-5">
                <div className="row align-items-center">
                  <div className="col-md-12 col-xs-12">
                    <div className="d-flex justify-content-between align-items-center mb-0 fw-bold text-dark">
                      Packaging Requirements and additional notes
                      <button
                        className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                        onClick={() => setOpen(true)}
                        disabled={
                          data?.getRfqViewDetail?.data?.additionalNotes
                            ?.length < 300
                        }
                      >
                        View on Full Screen
                      </button>
                    </div>
                    <div className="note-parse-html">
                      {(data?.getRfqViewDetail?.data?.additionalNotes &&
                        parse(data?.getRfqViewDetail?.data?.additionalNotes)) ||
                        'N/A'}
                    </div>
                  </div>
                  {/* <div className="col-md-3 col-xs-12 text-md-end text-sm-unset">
                    <button
                      className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                      onClick={() => setOpen1(true)}
                    >
                      View on Full Screen
                    </button>
                  </div> */}
                </div>
                {/* <div className="row">
                  <div className="col-12">
                    {truncateText(
                      data?.getRfqViewDetail?.data?.quoteAdditionalNotes,
                      50
                    )}
                  </div>
                </div> */}
              </div>

              <div className="container-fluid ps-3 pe-3">
                <div className="row">
                  <h5 className="mt-4 ps-3 text-dark fw-bold">User Details</h5>
                  <hr className="onDiscuss-hr" />
                </div>

                <div className="container ">
                  <div className="row">
                    <div className="col-xs-12 col-md-8 col-sm-12">
                      <div className="row">
                        <div className="col-md-6 col-xs-12 ps-0">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Full Name</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.buyerName}
                            </p>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Name</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.businessName}
                            </p>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Joined WorldTradeX</p>
                            <p className="fw-bold text-dark">
                              {moment(
                                data?.getRfqViewDetail?.data?.since
                              ).format('YYYY')}
                            </p>
                          </div>
                        </div>

                        <div className="col-md-6 col-xs-12 user-right">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Contact No.</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.phoneNo}
                            </p>
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Type</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.businessType}
                            </p>
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>Avg orders/year</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.ordersPerYear}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ps-3">
                  <h5 className="mt-4 text-dark fw-bold">
                    Enter details for Quote
                  </h5>
                  <hr className="onDiscuss-hr" />
                </div>

                <div className="container">
                  <div className="row">
                    <div className="col-md-5 col-xs-12">
                      <div className="mb-3">
                        <h6 className="fw-bold">Over all Estimated Price</h6>
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          value={overAllPrice}
                          disabled={!edit}
                          onChange={(e) => setOverallPrice(e.target.value)}
                          // defaultValue={`$${data?.getRfqViewDetail?.data?.overallPrice}`}
                          // disabled={edit ? false : true}
                        />
                      </div>

                      {/* <div className="mb-3">
                        <label
                          htmlFor="exampleFormControlInput1"
                          className="form-label"
                        >
                          For Address 1
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          defaultValue="10 Days"
                          disabled={edit ? false : true}
                        />
                      </div>

                      <div className="mb-3">
                        <label
                          htmlFor="exampleFormControlInput1"
                          className="form-label"
                        >
                          For Address 2
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          defaultValue="10 Days"
                          disabled={edit ? false : true}
                        />
                      </div> */}

                      <div className="mb-3">
                        <h6 className="fw-bold">
                          Estimated Delivery Time (Days)
                        </h6>
                        {/* For Address 3 */}
                        <input
                          type="text"
                          className="form-control form-control-input"
                          id="exampleFormControlInput1"
                          value={UpdatedEstimateTime}
                          disabled={!edit}
                          onChange={(e) =>
                            setUpdatedEstimateTime(e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ps-3">
                  <h6 className="fw-bold">Additional notes</h6>
                  <textarea
                    className="form-control addition-info-textarea mb-3"
                    id="exampleFormControlInput1"
                    value={UpdateAdditionalData}
                    disabled={!edit}
                    onChange={(e) => setUpdateAdditionalData(e.target.value)}
                  />
                </div>
                <div className="container mt-3">
                  <div className="row ps-3">
                    <h6 className="fw-bold">
                      Further Negotiation Possible
                      {/* <span className="form-label-required">*</span> */}
                    </h6>
                    <div className="mb-3">
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="further_negotiable"
                          id="inlineRadio1"
                          disabled={!edit}
                          defaultChecked={negotiation === true ? true : false} // Check if the value matches 'No'
                          onClick={(e: any) => setNegotiation(e.target.checked)}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          Yes
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="further_negotiable"
                          id="inlineRadio2"
                          disabled={!edit}
                          defaultChecked={negotiation === true ? true : false} // Check if the value matches 'No'
                          onClick={(e: any) => setNegotiation(!e.target.checked)}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          No
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                {edit ? (
                  <div className="container mt-3">
                    <div className="row">
                      <div className="col-md-3 col-xs-12">
                        <button
                          className="btn-internal-5 w-100 mt-5 fs-6"
                          onClick={updateRFQHandler}
                        >
                          Submit Updated Quote
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>
          </>
        </Spinner>
      )}

      {/* ACCEPTED */}

      {params?.id === `applied-${ids}` && (
        <Spinner show={isLoading}>
          {acceptedData?.viewOrderHistory?.data == null ? (
            <div className="text-center py-3">
              <h3 className="m-0 text-muted py-4">
                <i className="fa fa-warning me-2" />
                No Order Found
              </h3>
            </div>
          ) : (
            <div className="rounded rf-det-container position-relative mt-5">
              <div className="p-2">
                <div className="border-bottom-grey">
                  <h2 className="table-title1 mt-2 mb-5 text-center fs-3">
                    Purchase Order
                  </h2>

                  <img
                    onError={({ currentTarget }) => {
                      currentTarget.onerror = null; // prevents looping
                      currentTarget.src =
                        'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                    }}
                    src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                    alt="WTX-Logo"
                    style={{ width: 220, backgroundColor: '#f4f4f4' }}
                  />
                </div>
                <div className="container max-width-none mt-5">
                  <div className="row">
                    <div className="col-lg-4 mt-3">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 p-0 ">
                          Purchase Order
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="titles-8">PO ID</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {
                                  acceptedData?.viewOrderHistory?.data?.sellerPo
                                    ?.poId
                                }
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
                                {moment(
                                  acceptedData?.viewOrderHistory?.data?.sellerPo
                                    ?.date
                                ).format('MM/DD/YYYY')}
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
                                {
                                  acceptedData?.viewOrderHistory?.data?.sellerPo
                                    ?.rfqId
                                }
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
                                {
                                  acceptedData?.viewOrderHistory?.data?.sellerPo
                                    ?.quoteId
                                }
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4 mt-3">
                      <div className="mt-n-15">
                        <h2 className="table-title1 p-0">To</h2>
                        <p className="tit-7 m-0">
                          {
                            userData?.getUser?.data?.registrationInformation
                              ?.street
                          }
                          ,{' '}
                          {
                            userData?.getUser?.data?.registrationInformation
                              ?.state
                          }
                          ,{' '}
                          {
                            userData?.getUser?.data?.registrationInformation
                              ?.city
                          }
                          ,{' '}
                          {
                            userData?.getUser?.data?.registrationInformation
                              ?.country
                          }
                          ,{' '}
                          {
                            userData?.getUser?.data?.registrationInformation
                              ?.zipcode
                          }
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
                                {userData?.getUser?.data?.phone}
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
                                {userData?.getUser?.data?.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4 mt-3">
                      <div className="mt-n-15">
                        <h2 className="table-title1 p-0">From</h2>
                        <p className="tit-7 m-0">
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer
                              ?.firstName
                          }{' '}
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer
                              ?.lastName
                          }
                        </p>
                        <p className="tit-7 m-0 mb-3 mt-1">
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer?.address
                              ?.addressLine1
                          }
                          ,{' '}
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer?.address
                              ?.addressLine2
                          }
                          ,{' '}
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer?.address
                              ?.state
                          }
                          ,{' '}
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer?.address
                              ?.city
                          }
                          ,{' '}
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer?.address
                              ?.country
                          }
                          ,{' '}
                          {
                            acceptedData?.viewOrderHistory?.data?.buyer?.address
                              ?.pincode
                          }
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
                                {
                                  acceptedData?.viewOrderHistory?.data?.buyer
                                    ?.phone
                                }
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
                                {
                                  acceptedData?.viewOrderHistory?.data?.buyer
                                    ?.email
                                }
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="container max-width-none mt-10">
                  <div className="row">
                    <div className="col-xl-2-3 p-0 m-0">
                      <div className="">
                        <h2 className="table-title1 p-0">Sr. No</h2>
                        <p className="tit-8 m-0">01</p>
                      </div>
                    </div>
                    {/* <div className="col-xl-2-3 p-0 m-0">
                      <div className="">
                        <h2 className="table-title1 p-0">Product ID</h2>
                        <p className="tit-8 m-0">
                          {acceptedData?.viewOrderHistory?.data?.item?.id}{' '}
                        </p>
                      </div>
                    </div> */}
                    <div className="col-xl-2-3 p-0 m-0">
                      <div className="">
                        <h2 className="table-title1 p-0">Product Name</h2>
                        <p className="tit-8 m-0">
                          {acceptedData?.viewOrderHistory?.data?.item?.name}
                        </p>
                      </div>
                    </div>
                    <div className="col-xl-2-3 p-0 m-0">
                      <div className="">
                        <h2 className="table-title1 p-0">HSN Code</h2>
                        <p className="tit-8 m-0">
                          {acceptedData?.viewOrderHistory?.data?.item?.HSNCode}
                        </p>
                      </div>
                    </div>
                    <div className="col-xl-2-3 p-0 m-0">
                      <div className="">
                        <h2 className="table-title1 p-0">QTY</h2>
                        <p className="tit-8 m-0">
                          {acceptedData?.viewOrderHistory?.data?.item?.quantity}{' '}
                          {acceptedData?.viewOrderHistory?.data?.item?.unit}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* add delievery details */}
                <div className="container mt-12">
                  <div className="row justify-content-center ps-5 pe-5">
                    <div className="col-md-12 col-xs-12">
                      <div className="row">
                        <div className="col-md-3">
                          <h5>Delivery address:-</h5>
                        </div>
                        {acceptedData?.viewOrderHistory?.data
                          ?.deliveryAddress[0] === null ? (
                          ''
                        ) : (
                          <div className="col-md-8">
                            <div className="d-flex justify-content-between">
                              <p>Address details 1</p>
                              <p>
                                {acceptedData?.viewOrderHistory?.data
                                  ?.deliveryAddress[0]?.addressLine1 || 'N/A'}
                                ,{' '}
                                {acceptedData?.viewOrderHistory?.data
                                  ?.deliveryAddress[0]?.addressLine2 || 'N/A'}
                                ,{' '}
                                {acceptedData?.viewOrderHistory?.data
                                  ?.deliveryAddress[0]?.country || 'Country'}
                                ,{' '}
                                {acceptedData?.viewOrderHistory?.data
                                  ?.deliveryAddress[0]?.state || 'State'}
                                ,
                                {acceptedData?.viewOrderHistory?.data
                                  ?.deliveryAddress[0]?.city || 'City'}
                                ,{' '}
                                {acceptedData?.viewOrderHistory?.data
                                  ?.deliveryAddress[0]?.pincode || 'Zipcode'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="container max-width-none mt-7">
                  <div className="row">
                    <div className="col-12">
                      <h2 className="table-title1 p-0 mt-n-15">
                        Billing Details
                      </h2>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-6">
                            <p className="tit-8">Overall Amount Paid*</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7 d-flex justify-content-end">
                              {acceptedData?.viewOrderHistory?.data?.total}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-6">
                            <p className="tit-8">Total Amount (In Words)</p>
                          </div>
                          <div className="col-6 d-flex justify-content-end">
                            <p className="tit-7 text-end">
                              {convertAmountToWords(
                                acceptedData?.viewOrderHistory?.data?.total
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="container max-width-none mt-7">
                  <div className="row">
                    <div className="col-lg-4 mt-5">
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
                              <p className="tit-7">Full Payment</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Payment Method</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">Online</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4 mt-5">
                      <div className="mt-n-15">
                        <h2 className="table-title1 p-0">Pickup Details</h2>
                      </div>
                      {acceptedData?.viewOrderHistory?.data?.pickupAddress ===
                      null ? (
                        ''
                      ) : (
                        <>
                          <div className="w-100">
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Seller Name</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {
                                      acceptedData?.viewOrderHistory?.data
                                        ?.seller?.businessName
                                    }
                                  </p>
                                </div>
                              </div>
                            </div>
                            <p className="tit-7 mt-n-15 mt-1">
                              {acceptedData?.viewOrderHistory?.data
                                ?.pickupAddress?.addressLine1 || 'N/A'}
                              ,
                              {acceptedData?.viewOrderHistory?.data
                                ?.pickupAddress?.addressLine2 || 'N/A'}
                              ,
                              {acceptedData?.viewOrderHistory?.data
                                ?.pickupAddress?.city || 'N/A'}
                              ,
                              {acceptedData?.viewOrderHistory?.data
                                ?.pickupAddress?.state || 'N/A'}
                              ,
                              {acceptedData?.viewOrderHistory?.data
                                ?.pickupAddress?.country || 'N/A'}
                              ,
                              {acceptedData?.viewOrderHistory?.data
                                ?.pickupAddress?.pincode || 'N/A'}
                            </p>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {' '}
                                    {acceptedData?.viewOrderHistory?.data
                                      ?.seller?.phone || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Ready for Pickup Date</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">04/04/2024</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="container max-width-none">
                  <div className="row">
                    <h2 className="table-title1 mt-10 p-0">
                      Packaging Requirements and Additional Notes
                    </h2>
                    <p className="tit-8 mt-n-15 mt-2">
                      {(acceptedData?.viewOrderHistory?.data?.notes &&
                        parse(acceptedData?.viewOrderHistory?.data?.notes)) ||
                        'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Spinner>
      )}

      {/* CANCELLED  */}
      {params?.id == `cancel-${ids}` && (
        // <>
        //   <div className="pt-10 pb-10">
        //     <h5 className="text-center">RFQ Details</h5>
        //   </div>
        //   <div className="mt-5 rfq-details2">
        //     <div className="">
        //       <div className="h-100 image-container1 d-flex">
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //       </div>

        //       <hr />

        //       <div className="container">
        //         <div className="row">
        //           <div className="grid col-sm-12 col-xs-12">
        //             <div className="one">
        //               <h2 className="table-title1 mt-4">Details</h2>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 mb-3">
        //                   <div className="col-4">
        //                     <p className="tit-8 fw-bold">RFQ ID</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="titles-7fw-bold">#xxxxxx</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 mb-3">
        //                   <div className="col-4">
        //                     <p className="tit-8">Product Name</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">Name of the product</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 ">
        //                   <div className="col-4">
        //                     <p className="tit-8">Category</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">Plant Seed</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 mb-3">
        //                   <div className="col-4">
        //                     <p className="tit-8">Sub-Category</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">Flower Seeds</p>
        //                   </div>
        //                 </div>
        //               </div>
        //             </div>
        //             <div className="two">
        //               <h2 className="table-title1 mt-4">Delivery Details</h2>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Pickup Location</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">26/02/2024</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Drop Location</p>
        //                   </div>
        //                   <div className="col-8"></div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Address Details 1</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">
        //                       Address 1, Address 2, Country, State, City,
        //                       Zipcode
        //                     </p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Address Details 2</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">
        //                       Address 1, Address 2, Country, State, City,
        //                       Zipcode
        //                     </p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Address Details 2</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">
        //                       Address 1, Address 2, Country, State, City,
        //                       Zipcode
        //                     </p>
        //                   </div>
        //                 </div>
        //               </div>
        //             </div>
        //             <div className="three ps-10">
        //               <h2 className="table-title1 mt-4">Packaging details</h2>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">12x22x55 cm</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">4 Boxes</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">22x15x45 cm</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">1 Box</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Expected total Weight</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">120 Kgs</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Expected Delivery Time</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">10/03/2024</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Order Quantity</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">10000 Units</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Quatation Send By</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">02/03/2024</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-5">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Expected Amount</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">$12,000</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <h2 className="table-title1 mt-4">Other Details</h2>
        //               <div className="d-flex align-items-center info-item1">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Posted On</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">26/02/2024</p>
        //                   </div>
        //                 </div>
        //               </div>
        //             </div>
        //             <div className="four">
        //               <div className="mt-4">
        //                 <p>Packaging Requirements and additional notes</p>
        //               </div>

        //               {truncateText(
        //                 data?.getRfqViewDetail?.data?.quoteAdditionalNotes,
        //                 50
        //               )}
        //               <div className="d-block text-end mt-2">
        //                 <button>View on full screen</button>
        //               </div>
        //             </div>
        //           </div>
        //         </div>
        //       </div>

        //       {params?.id === 'cancel' ? (
        //         <div className="mb-3">
        //           <h2 className="table-title1 mt-4">Cancellation Reason</h2>
        //           <p className="titles-8">
        //             Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        //             Vivamus at arcu dignissim, tempus nulla mollis, suscipit
        //             libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
        //             porttitor eros. Nunc at sem{' '}
        //           </p>
        //         </div>
        //       ) : (
        //         ''
        //       )}
        //     </div>
        //   </div>
        // </>
        <Spinner show={loading}>
          <>
            <div className="mt-3 mb-3">
              <h4>RFQ Details</h4>
            </div>

            <div className="mt-5 rfq-details2">
              <div className="h-100 image-container1 d-flex">
                <img
                  onError={({ currentTarget }) => {
                    currentTarget.onerror = null; // prevents looping
                    currentTarget.src =
                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                  }}
                  src={
                    data?.getRfqViewDetail?.data?.productImage ||
                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                  }
                  className="p-image1"
                  alt="product"
                />
              </div>

              <hr />

              <div className="container-fluid mx-auto d-block">
                <div className="row">
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="titles-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.id}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Quotation ID</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.quoteId}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.productName}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 ">
                        <div className="col-4">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.category}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Sub-Category</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {data?.getRfqViewDetail?.data?.subCategory}
                          </p>
                        </div>
                      </div>
                    </div>

                    <h2 className="table-title1 mt-4">Other Details</h2>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Posted On</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7">
                            {moment(
                              data?.getRfqViewDetail?.data?.createdAt
                            ).format('MM/DD/YYYY')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Delivery Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Pickup Location</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data?.pickUpAddress
                                  ?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Drop Location</p>
                        </div>
                        <div className="col-8"></div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 1</p>
                        </div>
                        <div className="col-8">
                          {data?.getRfqViewDetail?.data?.deliveryAddress ==
                          null ? (
                            <p className="titles-7">
                              Address 1, Address 2, Country, State, <br />
                              City, Zipcode
                            </p>
                          ) : (
                            <p className="titles-7">
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine1
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.addressLine2
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.country
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.state
                              }
                              ,
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.city
                              }
                              ,{' '}
                              {
                                data?.getRfqViewDetail?.data
                                  ?.deliveryAddress?.[0]?.zipCode
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Address Details 2</p>
                      </div>
                      <div className="col-8">
                        {data?.getRfqViewDetail?.data?.deliveryAddress ==
                        null ? (
                          <p className="titles-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        ) : (
                          <p className="titles-7">
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.addressLine1
                            }
                            ,{' '}
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.addressLine2
                            }
                            ,
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.country
                            }
                            ,{' '}
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.state
                            }
                            ,
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.city
                            }
                            ,{' '}
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.zipCode
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center info-item1 mb-3">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Address Details 3</p>
                      </div>
                      <div className="col-8">
                        {data?.getRfqViewDetail?.data?.deliveryAddress ==
                        null ? (
                          <p className="titles-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        ) : (
                          <p className="titles-7">
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.addressLine1
                            }
                            ,{' '}
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.addressLine2
                            }
                            ,
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.country
                            }
                            ,{' '}
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.state
                            }
                            ,
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.city
                            }
                            ,{' '}
                            {
                              data?.getRfqViewDetail?.data
                                ?.deliveryAddress?.[0]?.zipCode
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  </div> */}
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Packaging details</h2>

                    {data?.getRfqViewDetail?.data?.packageDimensions.length > 0
                      ? data?.getRfqViewDetail?.data?.packageDimensions?.map(
                          (items: any, idx: number) => (
                            <div className="d-flex align-items-center info-item1 mb-3">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">
                                    {items?.length || 0} x {items?.width || 0} x{' '}
                                    {items?.height || 0}{' '}
                                    {items?.measurementUnit || 'cm'} (
                                    {items?.weight || 0} {items?.unit || 'kg'})
                                  </p>
                                </div>
                                <div className="col-8">
                                  <p className="titles-7 text-end">
                                    {items?.boxCount}{' '}
                                    {items?.boxCount > 1 ? 'Boxes' : 'Box'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )
                        )
                      : null}

                    {/* <div className="d-flex align-items-center info-item1 mb-3">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">22 x 15 x 45 cm</p>
                      </div>
                      <div className="col-8">
                        <p className="titles-7 text-end">
                          {
                            data?.getRfqViewDetail?.data?.packageDimensions[0]
                              ?.boxCount
                          }{' '}
                          Box
                        </p>
                      </div>
                    </div>
                  </div> */}
                    {/* 
                  <div className="d-flex align-items-center info-item1 mb-3">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Expected Total Weight</p>
                      </div>
                      <div className="col-8">
                        <p className="titles-7 text-end">
                          {
                            data?.getRfqViewDetail?.data?.packageDimensions[0]
                              ?.weight
                          }{' '}
                          Kg
                        </p>
                      </div>
                    </div>
                  </div> */}

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Delivery Time</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {data?.getRfqViewDetail?.data?.estimateTime}{' '}
                            {data?.getRfqViewDetail?.data?.estimateTime > 1
                              ? 'Days'
                              : 'Day'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Order Quantity</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {data?.getRfqViewDetail?.data?.quantity}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Quatation Send By</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            {moment(
                              data?.getRfqViewDetail?.data?.expiryDate
                            ).format('MM/DD/YYYY')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-5">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Amount</p>
                        </div>
                        <div className="col-8">
                          <p className="titles-7 text-end">
                            ${data?.getRfqViewDetail?.data?.expectedPrice}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="container-fluid mt-5">
                <div className="row align-items-center">
                  <div className="col-md-12 col-xs-12">
                    <div className="d-flex justify-content-between align-items-center mb-0 fw-bold text-dark">
                      Packaging Requirements and additional notes
                      <button
                        className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                        onClick={() => setOpen(true)}
                        disabled={
                          data?.getRfqViewDetail?.data?.additionalNotes
                            ?.length < 300
                        }
                      >
                        View on Full Screen
                      </button>
                    </div>
                    <div className="note-parse-html">
                      {(data?.getRfqViewDetail?.data?.additionalNotes &&
                        parse(data?.getRfqViewDetail?.data?.additionalNotes)) ||
                        'N/A'}
                    </div>
                  </div>
                  {/* <div className="col-md-3 col-xs-12 text-md-end text-sm-unset">
                  <button
                    className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                    onClick={() => setOpen1(true)}
                  >
                    View on Full Screen
                  </button>
                </div> */}
                </div>
                {/* <div className="row">
                <div className="col-12">
                  {truncateText(
                    data?.getRfqViewDetail?.data?.quoteAdditionalNotes,
                    50
                  )}
                </div>
              </div> */}
              </div>

              <div className="container-fluid ps-3 pe-3">
                <div className="row">
                  <h5 className="mt-4 ps-3 text-dark fw-bold">User Details</h5>
                  <hr className="onDiscuss-hr" />
                </div>

                <div className="container ">
                  <div className="row">
                    <div className="col-xs-12 col-md-8 col-sm-12">
                      <div className="row">
                        <div className="col-md-6 col-xs-12 ps-0">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Full Name</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.buyerName}
                            </p>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Name</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.businessName}
                            </p>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Joined WorldTradeX</p>
                            <p className="fw-bold text-dark">
                              {moment(
                                data?.getRfqViewDetail?.data?.since
                              ).format('YYYY')}
                            </p>
                          </div>
                        </div>

                        <div className="col-md-6 col-xs-12 user-right">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Contact No.</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.phoneNo}
                            </p>
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>Business Type</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.businessType}
                            </p>
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>Avg orders/year</p>
                            <p className="fw-bold text-dark">
                              {data?.getRfqViewDetail?.data?.ordersPerYear}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {params?.id === `cancel-${ids}` ? (
                  <div className="mb-3">
                    <h2 className="table-title1 mt-4">Cancellation Reason</h2>
                    <p className="titles-8">
                      {data?.getRfqViewDetail?.data?.reason || 'N/A'}
                    </p>
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>
          </>
        </Spinner>
      )}

      {/* VIEW FULL SCREEN MODDAL */}
      {open && (
        <Filters
          onClose={() => setOpen(false)}
          content={data?.getRfqViewDetail?.data?.additionalNotes}
          isParse
        />
      )}

      {open1 && (
        <Filters
          onClose={() => setOpen1(false)}
          content={data?.getRfqViewDetail?.data?.quoteAdditionalNotes}
        />
      )}
      {/* VIEW FULL SCREEN MODDAL */}
    </div>
  );
};

export default RFQDetails;
