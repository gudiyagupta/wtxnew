'use client';

import { useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import {
  ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL,
  GET_ORDERS,
} from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';

import { convertAmountToWords } from 'apps/buyer/components/number-converter/page';
import parse from 'html-react-parser';
import PoModal from 'apps/buyer/components/integrityTracker/poModal';
import AlertModal from 'apps/buyer/components/modal/AlertModal';
import { SKIP_UNSKIP_PO } from 'apps/buyer/graphql/mutation';
import toast from 'react-hot-toast';
import { PriceBreakDownCard } from 'apps/buyer/components/cards/price-breakdown';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [showLinkSubPOAlertModal, setShowLinkSubPOAlertModal] = useState(false);
  const [showRaiseTransXRFQAlertModal, setShowRaiseTransXRFQAlertModal] =
    useState(false);
    const [disabledStates, setDisabledStates] = useState<any>({}); // key: index, value: boolean
  const [showPoPopUp, setShowPoPopup] = useState(false);
  const [btnLoading, setbtnLoading] = useState(false);
  const [productIndex, setProductIndex] = useState<string>('');
  const [productName, setProductName] = useState<string>('');
  const [Poloading, setPoLoading] = useState<boolean>(false);
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
    orderStatus: 'ON_HOLD',
    poType: 'Seller',
  });
  const poId: any = params.id;
  const [updateSellerOrderRestriction] = useMutation(SKIP_UNSKIP_PO);
  const { loading, data } = useQuery(ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL, {
    variables: { poId: poId },
  });
  useEffect(() => {
    const userid = window.localStorage.getItem('userId') || '';
    SetOrderFilter({ ...orderFIlter, buyerId: userid });
  }, []);
  const { data: OrderList } = useQuery(GET_ORDERS, {
    variables: {
      input: orderFIlter,
    },
  });

  const Accepted_Ppd_Po_Detail = data?.getPoById?.data;

  // show alert modal based on sub PO order status
  useEffect(() => {
    if (
      Accepted_Ppd_Po_Detail &&
      Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.length > 0
    ) {
      {
        const subPOStatusHasNull =
          Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.some(
            (item: any) => item?.orderStatus === null
          );

        if (subPOStatusHasNull) {
          setShowLinkSubPOAlertModal(subPOStatusHasNull);
        } else {
          const subOrderStatusNotNull =
            Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.every(
              (item: any) =>
                item?.orderStatus === 'OPEN' ||
                item?.orderStatus === 'READY_FOR_PICKUP_SELLER'
            );
          if (
            subOrderStatusNotNull === true &&
            (Accepted_Ppd_Po_Detail?.transxPo === null ||
              Accepted_Ppd_Po_Detail?.transxPo?.rfqId === null)
          ) {
            setShowRaiseTransXRFQAlertModal(true);
          }
        }
      }
    }
  }, [Accepted_Ppd_Po_Detail]);
  const handleSkipPO = async (ProductIndex: number) => {
  const productList = Accepted_Ppd_Po_Detail?.additionalRequiredProduct || [];
  const product = productList[ProductIndex];

  const isSellerOrderRequired = product?.isSellerOrderRequired === true;
  const isCurrentlySkipped = disabledStates[ProductIndex] === true;
  const willBeSkipped = !isCurrentlySkipped;

  // Count how many required POs are not skipped
  const requiredUnskippedCount = productList.filter(
    (item: any, index: number) =>
      item?.isSellerOrderRequired === true && !disabledStates[index]
  ).length;

  // ✅ Prevent skipping the last required PO
  if (willBeSkipped && isSellerOrderRequired && requiredUnskippedCount <= 1) {
    toast.error("At least one Sub PO must be connected to proceed with this order.");
    return;
  }

  // Toggle UI state
  setDisabledStates((prev: any) => ({
    ...prev,
    [ProductIndex]: willBeSkipped,
  }));

  setbtnLoading(true);
  try {
    const { data } = await updateSellerOrderRestriction({
      variables: {
        input: {
          ppdPoId: Accepted_Ppd_Po_Detail?.ppdPo?.poId,
          productIdIndex: ProductIndex.toString(),
        },
      },
    });

    if (data?.updateSellerOrderRestriction?.success) {
      toast.success(data?.updateSellerOrderRestriction?.message);
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    } else {
      toast.error(data?.updateSellerOrderRestriction?.message || "Update failed.");
    }
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || "Something went wrong.");
  } finally {
    setbtnLoading(false);
  }
};

  // const handleSkipPO = async (ProductIndex: any) => {
  //   setDisabledStates((prev:any) => ({
  //     ...prev,
  //     [ProductIndex]: !prev[ProductIndex], // Toggle disabled state
  //   }));
  //   setbtnLoading(true);
  //   try {
  //     const { data } = await updateSellerOrderRestriction({
  //       variables: {
  //         input: {
  //           ppdPoId: Accepted_Ppd_Po_Detail?.ppdPo?.poId,
  //           productIdIndex: ProductIndex?.toString(),
  //         },
  //       },
  //     });
  //     if (data?.updateSellerOrderRestriction?.success) {
  //       setbtnLoading(false);
  //       toast.success(data?.updateSellerOrderRestriction?.message);
  //       setTimeout(() => {
  //         window.location.reload();
  //       }, 3000);
  //     } else {
  //       toast.error(data?.updateSellerOrderRestriction?.message);
  //       setbtnLoading(false);
  //     }
  //   } catch (err: any) {
  //     console.log(err);
  //     toast.error(err.message);
  //     setbtnLoading(false);
  //   }
  // };
  return (
    <Spinner show={loading || Poloading}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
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
                        <p className="tit-7">{Accepted_Ppd_Po_Detail?.id}</p>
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
                          {moment(Accepted_Ppd_Po_Detail?.ppdPo?.date).format(
                            'D-MMM-YY, HH:mm'
                          )}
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
                           {Accepted_Ppd_Po_Detail?.ppdPo?.rfqId}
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
                           {Accepted_Ppd_Po_Detail?.ppdPo?.quoteId}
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
                    {Accepted_Ppd_Po_Detail?.ppd?.businessName || 'N/A'}
                  </p>
                  {` ${
                    Accepted_Ppd_Po_Detail?.ppd?.address?.addressLine1 ?? ''
                  } ${
                    Accepted_Ppd_Po_Detail?.ppd?.address?.addressLine2 ?? ''
                  }, ${Accepted_Ppd_Po_Detail?.ppd?.address?.city ?? ''}, ${
                    Accepted_Ppd_Po_Detail?.ppd?.address?.state ?? ''
                  }, ${Accepted_Ppd_Po_Detail?.ppd?.address?.zipCode ?? ''}, ${
                    Accepted_Ppd_Po_Detail?.ppd?.address?.country ?? ''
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
                          {Accepted_Ppd_Po_Detail?.ppd?.phone || 'N/A'}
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
                          {Accepted_Ppd_Po_Detail?.ppd?.email || 'N/A'}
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
                      Accepted_Ppd_Po_Detail?.buyer?.address?.addressLine1 ?? ''
                    } ${
                      Accepted_Ppd_Po_Detail?.buyer?.address?.addressLine2 ?? ''
                    }, ${Accepted_Ppd_Po_Detail?.buyer?.address?.city ?? ''}, ${
                      Accepted_Ppd_Po_Detail?.buyer?.address?.state ?? ''
                    }, ${
                      Accepted_Ppd_Po_Detail?.buyer?.address?.zipCode ?? ''
                    }, ${
                      Accepted_Ppd_Po_Detail?.buyer?.address?.country ?? ''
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
                          {Accepted_Ppd_Po_Detail?.buyer?.phone || 'N/A'}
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
                          {Accepted_Ppd_Po_Detail?.buyer?.email || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-4 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">Sr. No</h2>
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
              <div className="col-4 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">QTY</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Ppd_Po_Detail?.item?.quantity}{' '}
                    {Accepted_Ppd_Po_Detail?.item?.unit}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <h4 className="mt-4">Raw Material Required</h4>
          {Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.length > 0 &&
            Accepted_Ppd_Po_Detail?.additionalRequiredProduct?.map(
              (item: any, index: any) => {
                const isDisabled = disabledStates[index] || false;
                const isSkipMode = item?.isSellerOrderRequired === null || item?.isSellerOrderRequired;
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
                            ) : item?.sellerPoId &&
                              item?.orderStatus === 'OPEN' ? (
                              <>
                                <div className="d-flex align-items-center gap-3 justify-content-center">
                                  <p className="table-title1 p-0">
                                    - Sub Po  {item?.sellerPoId} , Seller-{' '}
                                    {item?.seller} , Status -{' '}
                                    {item?.orderStatus}
                                  </p>
                                  <button
                                    key={item?.name}
                                    onClick={() => {
                                      setShowPoPopup(true);
                                      setProductIndex(index);
                                      setProductName(item?.name);
                                    }}
                                    style={{
                                      marginLeft: '10px',
                                      marginBottom: '10px',
                                    }}
                                  >
                                    Update Po
                                  </button>
                                </div>
                              </>
                            ) : item?.sellerPoId &&
                              item?.orderStatus !== 'OPEN' ? (
                              <p className="table-title1 p-0">
                                - Sub Po {item?.sellerPoId} , Seller-{' '}
                                {item?.seller} , Status - {item?.orderStatus}
                              </p>
                            ) : (
                              ''
                            )}
                            <button
                              key={item?.name}
                              onClick={() => handleSkipPO(index)}
                              // disabled={btnLoading}
                              disabled={isDisabled} 
                              className="no-translate"
                              style={{
                                marginLeft: '10px',
                                marginBottom: '10px',
                              }}
                            >
                                {item?.isSellerOrderRequired === false ? 'Unskip PO' : 'Skip PO'}
                               {/* {isSkipMode ? 'Skip PO' : 'Unskip PO'} */}
                              {/* {item?.isSellerOrderRequired === null
                                ? 'Skip PO'
                                : item?.isSellerOrderRequired
                                ? 'Skip PO'
                                : 'Unskip PO'} */}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                );
              }
            )}

          <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-12">
                <h2 className="table-title1 p-0 mt-n-15">Billing Details</h2>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-2">
                      <p className="tit-8">Overall Amount Paid*:</p>
                    </div>
                    <div className="col-2">
                      <p className="tit-7 d-flex justify-content-end">
                        {' '}
                        {formatDecimalPrice(Accepted_Ppd_Po_Detail?.total)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    {/* <div className="col-2">
                      <p className="tit-8">Total Amount (In Words)</p>
                    </div>
                    <div className="col-2 d-flex justify-content-end">
                      <p className="tit-7 text-right">
                        {Accepted_Ppd_Po_Detail?.total &&
                          convertAmountToWords(
                            Accepted_Ppd_Po_Detail?.total
                          )}{' '}
                        only
                      </p>
                    </div> */}
                    {/* Price Breakdown */}
                                  <PriceBreakDownCard orderType="primary"
                                   IntegrityTracker={Accepted_Ppd_Po_Detail?.integrityTracker}
              TrackerFee={Accepted_Ppd_Po_Detail?.trackerFee}
              platformFee={Accepted_Ppd_Po_Detail?.paymentFees}
              trackerCost={Accepted_Ppd_Po_Detail?.trackerData?.trackerCost}
              total={Accepted_Ppd_Po_Detail?.total}
              orderAmoount={Accepted_Ppd_Po_Detail?.subTotal}/>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <h2 className="table-title1 mt-n-15 p-0">Payment Details</h2>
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
              {/* <div className="col-lg-4">
                <div className="mt-n-15">
                  <h2 className="table-title1 p-0">Pickup Details</h2>
                </div>
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Business Name</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Accepted_Ppd_Po_Detail?.seller?.businessName ||
                            'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="tit-7 mt-n-15 mt-1">
                    {` ${
                      Accepted_Ppd_Po_Detail?.pickupAddress?.addressLine1 ?? ''
                    } ${
                      Accepted_Ppd_Po_Detail?.pickupAddress?.addressLine2 ?? ''
                    }, ${Accepted_Ppd_Po_Detail?.pickupAddress?.city ?? ''}, ${
                      Accepted_Ppd_Po_Detail?.pickupAddress?.state ?? ''
                    }, ${
                      Accepted_Ppd_Po_Detail?.pickupAddress?.zipCode ?? ''
                    }, ${Accepted_Ppd_Po_Detail?.pickupAddress?.country ?? ''}`}
                  </p>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-8">
                        <p className="tit-8">
                          {Accepted_Ppd_Po_Detail?.seller?.email || 'N/A'}
                        </p>
                      </div>
                      <div className="col-4">
                        <p className="tit-7">
                          {Accepted_Ppd_Po_Detail?.seller?.phone || 'N/A'}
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
                        <p className="tit-7">
                          {(Accepted_Ppd_Po_Detail?.pickupDate &&
                            moment(Accepted_Ppd_Po_Detail?.pickupDate)
                              .local()
                              .format('MM/DD/YYYY HH:mm')
                              .toString()) ||
                            'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div> */}
            </div>
          </div>
          <div className="mb-3 mt-4">
            <label htmlFor="textarea-input" className="form-big-label mb-3">
              Pickup Package Dimension/Weight
            </label>
            {Accepted_Ppd_Po_Detail?.packageDimensions?.map((item: any) => (
              <div key={item} className="container p-0 m-0 mt-2">
                <div className="row p-0 m-0">
                  <div className="col-12 col-sm-6 m-0 p-0">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">
                        Dimension (L x W x H Per Box)
                      </span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <div className="d-flex align-items-center">
                      <span className="form-label-custom me-2">Lenght</span>
                      <input
                        type="text"
                        id="quantity"
                        disabled
                        className="form-control custom-input w-50 me-2"
                        name="length"
                        // onChange={handleChange}
                        value={item.length}
                        required
                      />
                      <span className="form-label-custom me-2">Width</span>
                      <input
                        type="text"
                        id="quantity"
                        disabled
                        className="form-control custom-input w-50 me-2"
                        name="width"
                        // onChange={handleChange}
                        value={item.width}
                        required
                      />
                      <span className="form-label-custom me-2">Height</span>
                      <input
                        type="text"
                        id="quantity"
                        disabled
                        className="form-control custom-input w-50 me-2"
                        name="height"
                        // onChange={handleChange}
                        value={item.height}
                        required
                      />
                      <div className="custom-select-dropdown w-50">
                        <select
                          className="form-control"
                          name="weight_unit"
                          // onChange={handleChange}
                          value={item.measurementUnit}
                          required
                          disabled
                        >
                          <option value={item.measurementUnit?.toUpperCase()}>
                            {item.measurementUnit || 'N/A'}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Weight(Per Box)</span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <div className="d-flex align-items-center">
                      <input
                        type="text"
                        id="quantity"
                        disabled
                        className="form-control custom-input w-50 ms-2 me-2"
                        name="weight"
                        // onChange={handleChange}
                        value={item.weight}
                        required
                      />
                      <div className="custom-select-dropdown w-50">
                        <select
                          className="form-control"
                          name="unit"
                          // onChange={handleChange}
                          value={item.unit || 'N/A'}
                          required
                          disabled
                        >
                          <option value={item.unit?.toUpperCase()}>
                            {item.unit || 'N/A'}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Number of Boxes</span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 ms-2"
                      name="no_of_box"
                      // onChange={handleChange}
                      value={item.boxCount}
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="container max-width-none">
            <div className="row">
              <h2 className="table-title1 mt-5 p-0">
                Packaging Requirements and Additional Notes:
              </h2>
              <p className="tit-8 mt-n-15 mt-3">
                {(Accepted_Ppd_Po_Detail?.notes &&
                  parse(Accepted_Ppd_Po_Detail?.notes)) ||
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
                                <source src={media?.url} type="video/mp4" />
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
                                  {Accepted_Ppd_Po_Detail?.buyer?.fullName ||
                                    'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                          <p className="tit-7 mt-n-15 mt-1">
                            {item?.addressLine1 || 'N/A'},
                            {item?.addressLine2 || 'N/A'},{item?.city || 'N/A'},
                            {item?.state || 'N/A'},{item?.zipCode || 'N/A'},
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
                                  {Accepted_Ppd_Po_Detail?.buyer?.phone ||
                                    'N/A'}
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
            loading={Poloading}
            setLoading={setPoLoading}
          />
        )}

        {/* alert modal for link sub POs - renders when any of the sub POs is not linked */}
        {showLinkSubPOAlertModal && (
          <AlertModal
            successHandler={() => {
              setShowLinkSubPOAlertModal(false);
            }}
            title="Link Sub POs"
            subtitle="Your PPD PO is confirmed!"
            note="You need to link Sub POs for all the raw materials to proceed further. To link Sub POs, click on the Update PO option and raise an RFQ to the seller for each individual raw material by selecting Create New PO. Once the Seller's PO is confirmed you can link it using the Connect Existing option available."
            btnName="Got It"
          />
        )}

        {/* alert modal for raise TransX RFQ - renders when all sub POs are linked & TransX RFQ is not raised yet */}
        {showRaiseTransXRFQAlertModal && (
          <AlertModal
            successHandler={() => {
              setShowRaiseTransXRFQAlertModal(false);
              setTimeout(() => {
                window.location.href = `/app/rfq/raise-rfq-transx`;
              }, 1000);
            }}
            title="Raise GoX RFQ"
            note="Once all Sub POs for the raw materials are linked, please raise an RFQ to GoX to obtain competitive pricing for logistics and confirm the order."
            btnName="Raise RFQ to GoX"
            handleClose={() => {
              setShowRaiseTransXRFQAlertModal(false);
            }}
          />
        )}
      </div>
    </Spinner>
  );
}
