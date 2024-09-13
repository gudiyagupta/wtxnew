'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

// static imports
import backButton from '../../../../assets/Chevron-left.png';
import {
  GET_ACCEPTED_RFQ_LIST,
  RFQ_BY_QUOTE_ID,
} from '../../../..//graphql/queries/rfq';
import { formatDate } from 'apps/seller/utils/functions';
import IntegrityTracker from 'apps/seller/components/integrityTracker/tracker';
import AddIntegrityTracker from 'apps/seller/components/integrityTracker/trackerAddDetail';
import ConfirmTracker from 'apps/seller/components/integrityTracker/confirmTracker';

interface RfqProps {
  id: string;
  productName: string;
  createdAt: string;
  quantity: string;
  unit: string;
  detailRequirements: string;
  expiryDate: string;
  integrityTracker: string;
  HSNCode: string;
  estimateTime: string;
  additionalNotes: string;
  buyerName: string;
  quoteId: string;
  reason: string;
  categoryName: string;
  subCategoryName: string;
  updatedAt: string;
  sellerPoId: string;
  productUnitPrice: string;
}
interface Dimension {
  length: string;
  width: string;
  height: string;
  unit: string;
}
interface Weight {
  noOfboxes: string;
  unit: string;
}
interface Package {
  id: number;
  dimension: Dimension;
  weight: Weight;
  numberOfBoxes: string;
}
interface businessProps {
  fullName: string;
  name: string;
  businessName: string;
  createdAt: string;
  phone: string;
  businessType: string;
}

interface businessAddressProps {
  address_line1: string;
  address_line2: string;
  city: string;
  country: string;
  state: string;
  postal_code: string;
}

const AcceptedRfqViewQuote = (props: any) => {
  const { id } = useParams();
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [rfqDetails, setRfqDetails] = useState<RfqProps>();
  const [showSpinner, setShowSpinner] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [rfqStatus, setRfqStatus] = useState('');
  const [openTrackerModal, setOpenTrackerModal] = useState<boolean>(false);
  const [openAddTracker, setOpenAddTracker] = useState<boolean>(false);
  const [openConfirmTracker, setOpenConfirmTracker] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    category: '',
    subCategory: '',
    product: '',
    productQuotePrice: '',
    estimatedPreparationTime: '',
    hsnCode: '',
    estimatedInvoiceAmount: '',
    addressLine1: '',
    addressLine2: '',
    country: '',
    city: '',
    state: '',
    zipCode: '',
    additionalNotes: '',
    furtherNegotiationPossible: '',
    noOfPallets: '',
    BoxesPerPallet: '',
    TrackerPerPallet: '',
    TrackersRequired: '',
    trackerCost: ''
  });

  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);

  const router = useRouter();

  const { data: acceptedRFqList } = useQuery(GET_ACCEPTED_RFQ_LIST, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });

  useEffect(() => {
    if (acceptedRFqList) {
      fetchDetails();
    }
  }, [acceptedRFqList]);

  const fetchDetails = () => {
    try {
      setShowSpinner(true);
      const res = acceptedRFqList?.getAcceptedRFQList?.data;
      if (res) {
        const matchedItem = res.find((item: any) => item.id === id);
        setRfqStatus(matchedItem?.status);
        setRfqDetails(matchedItem);
        setBusinessDetails(matchedItem?.buyerData);
        setBusinessAddress(matchedItem?.buyerData?.address[0]);
        setShowSpinner(false);
      }
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  const { data: productInfo, loading: productInfoLoading } = useQuery(
    RFQ_BY_QUOTE_ID,
    {
      variables: {
        rfqId: id,
        status: rfqStatus === 'Open' ? 'OPEN' : 'INVITE',
      },
      skip: !id || !rfqStatus,
    }
  );

  useEffect(() => {
    if (productInfo) {
      fetchProductInfo();
    }
  }, [productInfo]);

  const fetchProductInfo = () => {
    setShowSpinner(true);
    try {
      const res = productInfo?.getProductByQuoteID?.data;
      if (res) {
        setFormData({
          ...formData,
          productQuotePrice: res?.productQuotePrice,
          estimatedInvoiceAmount: res?.overallPrice,
          addressLine1: res?.pickUpAddress?.addressLine1,
          addressLine2: res?.pickUpAddress?.addressLine2,
          country: res?.pickUpAddress?.country,
          city: res?.pickUpAddress?.city,
          state: res?.pickUpAddress?.state,
          zipCode: res?.pickUpAddress?.zipCode,
          hsnCode: res?.attributes?.hsnCode,
          additionalNotes: res?.additionalNotes,
          estimatedPreparationTime: res?.estimateTime,
          furtherNegotiationPossible:
            res?.furtherNegotiationPossible === true ? 'Yes' : 'No',
          noOfPallets: res?.trackerData?.pallets,
          BoxesPerPallet: res?.trackerData?.boxesPerPallet,
          TrackerPerPallet: res?.trackerData?.trackerPerPallet,
          TrackersRequired: res?.trackerData?.trackerRequired,
          trackerCost: res?.trackerData?.trackerCost,
        });
        const formattedData = res?.packageDimensions?.map(
          (item: any, index: any) => ({
            id: index + 1,
            dimension: {
              length: item.length.toString(),
              width: item.width.toString(),
              height: item.height.toString(),
              unit: item.measurementUnit,
            },
            weight: {
              noOfboxes: item.weight.toString(),
              unit: item.unit,
            },
            numberOfBoxes: item.boxCount.toString(),
          })
        );
        setPackages(formattedData);
      }
      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  return (
    <section className="">
      <div className="container">
        <Spinner show={productInfoLoading}>
          <div className="row">
            <div className="col-12 col-md-12 col-lg-12">
              <div className="card mt-3">
                <div className="card_header">
                  <div className="profile_header">
                    <div className="d-flex align-items-center">
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle">
                        Accepted RFQs
                      </h5>
                    </div>
                  </div>
                  <Spinner show={showSpinner || productInfoLoading}>
                    <form>
                      <div className="row mb-3">
                        <div className="mt-2">
                          <div className="d-flex align-items-center justify-content-between">
                            <h3 className="mb-2 mt-4">RFQ/Product Details</h3>
                            <button
                              type="button"
                              className="btn-track-order"
                              style={{ marginRight: '10px' }}
                              onClick={() => setOpenTrackerModal(true)}
                            >
                              Place Tracker Order
                            </button>
                          </div>

                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5">
                              {/* RFQ ID */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">RFQ ID</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">#{rfqDetails?.id}</p>
                                </div>
                              </div>
                              {rfqStatus !== 'Open' && (
                                <>
                                  {/* Quotation ID */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Quotation ID</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.quoteId
                                          ? `#${rfqDetails?.quoteId}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                  {/* Purchase Order ID */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Purchase Order ID</p>
                                    </div>

                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.sellerPoId
                                          ? `#${rfqDetails?.sellerPoId}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </>
                              )}

                              {rfqStatus !== 'Open' && (
                                <>
                                  {/* Quote Accepted on */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Quote Accepted on</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.updatedAt
                                          ? formatDate(rfqDetails?.updatedAt)
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </>
                              )}

                              {/* Product Name */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Product Name</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {' '}
                                    {rfqDetails?.productName
                                      ? rfqDetails?.productName
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>

                              {rfqStatus !== 'Open' && (
                                <>
                                  {/* Category */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Category</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.categoryName
                                          ? rfqDetails?.categoryName
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Sub Category */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Sub Category</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {rfqDetails?.subCategoryName
                                          ? rfqDetails?.subCategoryName
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </>
                              )}
                              {rfqStatus === 'Open' && (
                                <>
                                  {/* RFQ Raised Date */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">RFQ Raised Date</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {' '}
                                        {formatDate(rfqDetails?.createdAt)}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Qty for Quote */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Qty for Quote</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.quantity
                                          ? `${rfqDetails?.quantity} ${rfqDetails?.unit}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Integrity Tracker Required */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">
                                        Integrity Tracker Required
                                      </p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {' '}
                                        {rfqDetails?.integrityTracker
                                          ? 'Yes'
                                          : 'No' || 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                            {rfqStatus !== 'Open' && (
                              <>
                                <div className="col-12 col-md-6 col-lg-5">
                                  {/* RFQ Raised Date */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">RFQ Raised Date</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {' '}
                                        {formatDate(rfqDetails?.createdAt)}
                                      </p>
                                    </div>
                                  </div>
                                  {/* Qty for Quote */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Qty for Quote</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.quantity
                                          ? `${rfqDetails?.quantity} ${rfqDetails?.unit}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Estimated Price */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Estimated Price</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.productUnitPrice &&
                                        rfqDetails?.quantity
                                          ? `$${(
                                              parseFloat(
                                                rfqDetails?.productUnitPrice
                                              ) * parseInt(rfqDetails?.quantity)
                                            ).toFixed(2)}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* HSN Code */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">HSN Code</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.HSNCode
                                          ? rfqDetails?.HSNCode
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Expected Ready For Pick Up (Days) */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">
                                        Expected Ready For Pick Up (Days)
                                      </p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {' '}
                                        {rfqDetails?.estimateTime || 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Integrity Tracker Required */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">
                                        Integrity Tracker Required
                                      </p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {' '}
                                        {rfqDetails?.integrityTracker
                                          ? 'Yes'
                                          : 'No' || 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                          {productInfo?.getProductByQuoteID?.data
                            ?.additionalNotes ? (
                            <div className="row">
                              <h5 className="mb-2 mt-4">
                                Additional Notes by Buyer
                              </h5>
                              <div className="col-md-12">
                                <p className="tit-2-a">
                                  {
                                    productInfo?.getProductByQuoteID?.data
                                      ?.additionalNotes
                                  }
                                </p>
                              </div>
                            </div>
                          ) : (
                            ''
                          )}
                          <h3 className="mb-2 mt-4">User Details</h3>
                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5">
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Full Name</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.name
                                      ? businessDetails?.name
                                      : businessDetails?.fullName
                                      ? businessDetails?.fullName
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Business Name</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.businessName
                                      ? businessDetails?.businessName
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Joined WorldTradeX</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.createdAt
                                      ? moment(
                                          businessDetails?.createdAt
                                        ).format('YYYY')
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-md-6 col-lg-5">
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Business Contact No.</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {' '}
                                    {businessDetails?.phone
                                      ? businessDetails?.phone
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Business Type</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.businessType
                                      ? businessDetails?.businessType
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              {/* <div className="row">
                              <div className="col-md-6 col-6">
                                <p className="tit-8">Avg orders/year</p>
                              </div>
                              <div className="col-md-6 col-6">
                                <p className="tit-2-a">25</p>
                              </div>
                            </div> */}
                            </div>
                          </div>
                          <h3 className="mb-2 mt-4">Enter details for Quote</h3>
                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5 mt-3">
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <label className="tit-2-a">
                                    Product Quote Price ($)
                                  </label>
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={parseFloat(
                                      formData?.productQuotePrice
                                    ).toFixed(2)}
                                    disabled
                                  />
                                </div>
                              </div>
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <label className="tit-2-a">
                                    Overall Estimated Invoice amount ($)
                                  </label>
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={parseFloat(
                                      formData?.estimatedInvoiceAmount
                                    ).toFixed(2)}
                                    disabled
                                  />
                                </div>
                              </div>
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <label className="tit-2-a">
                                    Estimated Preparation Time (Days)
                                  </label>
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={formData?.estimatedPreparationTime}
                                    disabled
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <h5 className="mb-2 mt-4">Pickup Address</h5>
                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5 mt-3">
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={formData?.addressLine1}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    name="description"
                                    value={formData?.addressLine2}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    value={formData?.city}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    value={formData?.state}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    name="description"
                                    value={formData?.country}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    name="description"
                                    value={formData?.zipCode}
                                    disabled
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          {packages?.length > 0 ? (
                            // <div className="row">
                            //   <div className="col-12 col-md-12 col-lg-12 mt-3">
                            //     <div className="row mb-2">
                            //       <div className="">
                            //         <h5 className="mt-5">Package dimension/weight</h5>
                            //         {packages?.map((packageItem, index) => (
                            //           <>
                            //             <div className="row align-items-center mb-3 dimensions_section position-relative">
                            //               <div className="col-md-6">
                            //                 <label
                            //                   htmlFor="dimension"
                            //                   className="py-2"
                            //                 >
                            //                   Dimension (L x W x H Per Box)
                            //                 </label>
                            //                 <div className="d-flex ">
                            //                   <div className="d-flex align-items-center input-group me-1">
                            //                     <label
                            //                       htmlFor="length"
                            //                       className="me-2"
                            //                     >
                            //                       L
                            //                     </label>
                            //                     <input
                            //                       type="text"
                            //                       id="length"
                            //                       className="form-control "
                            //                       placeholder="L"
                            //                       disabled
                            //                       value={packageItem.dimension.length}
                            //                     />
                            //                   </div>
                            //                   <div className="d-flex align-items-center input-group me-1">
                            //                     <label
                            //                       htmlFor="width"
                            //                       className="me-2"
                            //                     >
                            //                       W
                            //                     </label>
                            //                     <input
                            //                       type="text"
                            //                       id="width"
                            //                       className="form-control"
                            //                       placeholder=""
                            //                       disabled
                            //                       value={packageItem.dimension.width}
                            //                     />
                            //                   </div>
                            //                   <div className="d-flex align-items-center input-group me-1">
                            //                     <label
                            //                       htmlFor="height"
                            //                       className="me-2"
                            //                     >
                            //                       H
                            //                     </label>
                            //                     <input
                            //                       type="text"
                            //                       id="height"
                            //                       className="form-control"
                            //                       placeholder="H"
                            //                       disabled
                            //                       value={packageItem.dimension.height}
                            //                     />
                            //                   </div>
                            //                   <select
                            //                     className="input-group-text dropdown_small_screen"
                            //                     id="lengthUnit"
                            //                     disabled
                            //                   >
                            //                     <option
                            //                         value=""
                            //                         className="text-start"
                            //                       >
                            //                         Select
                            //                       </option>
                            //                     <option
                            //                       value="cm"
                            //                       className="text-start"
                            //                       selected={"CM" === packageItem.dimension.unit}
                            //                     >
                            //                       CM
                            //                     </option>
                            //                     <option
                            //                       value="in"
                            //                       className="text-start"
                            //                       selected={("INCH" || "in") === packageItem.dimension.unit}
                            //                     >
                            //                       IN
                            //                     </option>
                            //                   </select>
                            //                 </div>
                            //               </div>
                            //               <div className="col-md-5 d-flex justify-items-evenly">
                            //                 <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                            //                   <label
                            //                     htmlFor="weight-div"
                            //                     className="py-2"
                            //                   >
                            //                     Weight (Per Box)
                            //                   </label>
                            //                   <div
                            //                     id="weight-div"
                            //                     className="d-flex flex-row"
                            //                   >
                            //                     <input
                            //                       type="text"
                            //                       id="weight"
                            //                       className="form-control me-2 w-50"
                            //                       placeholder=""
                            //                       disabled
                            //                       value={
                            //                         packageItem.weight.noOfboxes
                            //                       }
                            //                     />
                            //                     <select
                            //                       className="input-group-text dropdown_small_screen"
                            //                       id="weightUnit"
                            //                       disabled
                            //                     >
                            //                       <option
                            //                         value=""
                            //                         className="text-start"
                            //                       >
                            //                         Select
                            //                       </option>
                            //                       <option
                            //                         value="kg"
                            //                         className="text-start"
                            //                         selected={"KG" === packageItem.weight.unit}
                            //                       >
                            //                         KG
                            //                       </option>
                            //                       <option
                            //                         value="lbs"
                            //                         className="text-start"
                            //                         selected={("GM" || "lbs") === packageItem?.weight?.unit}
                            //                         >
                            //                         LBS
                            //                       </option>

                            //                     </select>
                            //                   </div>
                            //                 </div>
                            //                 <div className="col-lg-6">
                            //                   <label htmlFor="boxes" className="py-2">
                            //                     # of Boxes
                            //                   </label>
                            //                   <input
                            //                     type="number"
                            //                     id="boxes"
                            //                     className="form-control"
                            //                     disabled
                            //                     value={
                            //                       packageItem.numberOfBoxes
                            //                     }
                            //                   />
                            //                 </div>
                            //               </div>
                            //             </div>
                            //           </>
                            //         ))}
                            //       </div>
                            //     </div>
                            //   </div>
                            // </div>

                            // Package dimension/weight
                            <div className="row">
                              <div className="col-12 col-md-12 col-lg-12 mt-3">
                                <div className="row mb-2">
                                  <div className="">
                                    <h5 className="mt-5">
                                      Package dimension/weight
                                    </h5>
                                    {packages?.map((packageItem, index) => (
                                      <>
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
                                                  L
                                                </label>
                                                <input
                                                  type="text"
                                                  id="length"
                                                  className="form-control "
                                                  placeholder="L"
                                                  value={
                                                    packageItem.dimension.length
                                                  }
                                                  disabled
                                                />
                                              </div>
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="width"
                                                  className="me-2"
                                                >
                                                  W
                                                </label>
                                                <input
                                                  type="text"
                                                  id="width"
                                                  className="form-control"
                                                  placeholder="W"
                                                  value={
                                                    packageItem.dimension.width
                                                  }
                                                  disabled
                                                />
                                              </div>
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="height"
                                                  className="me-2"
                                                >
                                                  H
                                                </label>
                                                <input
                                                  type="text"
                                                  id="height"
                                                  className="form-control"
                                                  placeholder="H"
                                                  value={
                                                    packageItem.dimension.height
                                                  }
                                                  disabled
                                                />
                                              </div>
                                              <select
                                                className="input-group-text dropdown_small_screen"
                                                id="lengthUnit"
                                                value={
                                                  packageItem.dimension.unit
                                                }
                                                disabled
                                              >
                                                <option
                                                  value=""
                                                  className="text-start"
                                                >
                                                  Select
                                                </option>
                                                <option
                                                  value="cm"
                                                  selected={
                                                    ('CM' || 'cm') ===
                                                    packageItem.dimension.unit
                                                  }
                                                  className="text-start"
                                                >
                                                  CM
                                                </option>
                                                <option
                                                  value="in"
                                                  selected={
                                                    ('INCH' || 'in') ===
                                                    packageItem.dimension.unit
                                                  }
                                                  className="text-start"
                                                >
                                                  IN
                                                </option>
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
                                                  type="text"
                                                  id="weight"
                                                  className="form-control me-2 w-50"
                                                  placeholder=""
                                                  value={
                                                    packageItem.weight.noOfboxes
                                                  }
                                                  disabled
                                                />
                                                <select
                                                  className="input-group-text dropdown_small_screen"
                                                  id="weightUnit"
                                                  // value={"KG"  ? packageItem.weight.unit : "LBS"}

                                                  value={
                                                    packageItem?.weight?.unit
                                                  }
                                                  disabled
                                                >
                                                  <option
                                                    value=""
                                                    className="text-start"
                                                  >
                                                    Select
                                                  </option>
                                                  <option
                                                    value="kg"
                                                    className="text-start"
                                                    selected={
                                                      'KG' ===
                                                      packageItem.weight.unit
                                                    }
                                                    // selected={"KG" === packageItem?.weight?.unit}
                                                  >
                                                    KG
                                                  </option>
                                                  <option
                                                    value="lbs"
                                                    className="text-start"
                                                    selected={
                                                      ('GM' || 'lbs') ===
                                                      packageItem?.weight?.unit
                                                    }
                                                  >
                                                    LBS
                                                  </option>
                                                </select>
                                              </div>
                                            </div>
                                            <div className="col-lg-6">
                                              <label
                                                htmlFor="boxes"
                                                className="py-2"
                                              >
                                                # of Boxes
                                              </label>
                                              <input
                                                type="number"
                                                id="boxes"
                                                className="form-control"
                                                value={
                                                  packageItem.numberOfBoxes
                                                }
                                                disabled
                                              />
                                            </div>
                                          </div>
                                          {/* Put delete and other icon here...  */}
                                          {/* This one is for smaller devices... */}

                                          {/* This one is for bigger screens... */}
                                        </div>
                                      </>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            ''
                          )}

                          {/* Tracker Requirements */}
                          <div className="d-flex flex-column">
                            <div>
                              <h5 className="mt-5">Tracker Requirement</h5>
                            </div>
                            <div className="d-flex justify-content-between">
                              {/* No of Pallets */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label htmlFor="noOfPallets" className="me-1">
                                  No of Pallets
                                </label>
                                <input
                                  type="number"
                                  id="noOfPallets"
                                  className="form-control rounded-2 mw_120px"
                                  placeholder=""
                                  min={1}
                                  step={1}
                                  value={formData?.noOfPallets}
                                  disabled
                                />
                              </div>
                              {/* Boxes/Pallet */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label
                                  htmlFor="BoxesPerPallet"
                                  className="me-1"
                                >
                                  Boxes/Pallet
                                </label>
                                <input
                                  type="number"
                                  id="BoxesPerPallet"
                                  className="form-control rounded-2 mw_120px"
                                  min={1}
                                  step={1}
                                  value={formData?.BoxesPerPallet}
                                  disabled
                                />
                              </div>
                              {/* Tracker/Pallet */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label
                                  htmlFor="TrackerPerPallet"
                                  className="me-1"
                                >
                                  Tracker/Pallet
                                </label>
                                <input
                                  type="number"
                                  id="TrackerPerPallet"
                                  className="form-control rounded-2 mw_120px"
                                  min={1}
                                  step={1}
                                  value={formData?.TrackerPerPallet}
                                  disabled
                                />
                              </div>
                              {/* Trackers Required */}
                              <div className="d-flex align-items-center overflow_break_word me-1 mb-5">
                                <label
                                  htmlFor="TrackersRequired"
                                  className="me-1"
                                >
                                  Trackers Required
                                </label>
                                <input
                                  type="number"
                                  id="TrackersRequired"
                                  className="form-control rounded-2 mw_120px"
                                  min={1}
                                  step={1}
                                  value={formData?.TrackersRequired}
                                  disabled
                                />
                              </div>

                              {/* Total Cost $ ={' '}  */}
                              <div className="d-flex align-items-center input=group ">
                                <div>
                                  Total Cost $ ={' '}
                                  {formData?.trackerCost
                                    ? parseFloat(formData?.trackerCost).toFixed(
                                        2
                                      )
                                    : '0.00'}
                                </div>
                              </div>
                            </div>
                          </div>

                          {formData?.additionalNotes ? (
                            <div className="row">
                              <h5 className="mb-2 mt-4">Additional Notes</h5>
                              <div className="col-md-12">
                                <div className="notes_descp">
                                  <p className="tit-2-a">
                                    {formData?.additionalNotes}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            ''
                          )}

                          <div className="row">
                            <h5 className="mb-2 mt-4">
                              {' '}
                              Further Negotiation Possible
                            </h5>
                            <div className="col-12">
                              <div className="col-md-3 mt-3">
                                <label>
                                  <input
                                    type="radio"
                                    value="Yes"
                                    checked={
                                      formData.furtherNegotiationPossible ===
                                      'Yes'
                                    }
                                    className="mx-1"
                                    disabled
                                  />
                                  Yes
                                </label>
                                <label className="ms-10">
                                  <input
                                    type="radio"
                                    value="No"
                                    checked={
                                      formData.furtherNegotiationPossible ===
                                      'No'
                                    }
                                    className="mx-1"
                                    disabled
                                  />
                                  No
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>
                  </Spinner>
                </div>
              </div>
            </div>
          </div>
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
    </section>
  );
};

export default AcceptedRfqViewQuote;
