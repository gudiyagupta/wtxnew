'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import backButton from '../../../../assets/Chevron-left.png';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

// static data
import { GET_REJECTED_RFQ_LIST, RFQ_BY_QUOTE_ID } from '../../../../graphql/queries/rfq';
import Cookies from 'js-cookie';


interface RfqProps {
  id: string;
  productName: string;
  createdAt: string;
  quantity: number;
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
  productUnitPrice: number;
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

const RejectedRfqViewQuote = (props: any) => {
  const { id } = useParams();
  const [showSpinner, setShowSpinner] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [rfqDetails, setRfqDetails] = useState<RfqProps>();
  const [rfqStatus, setRfqStatus] = useState('');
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
    productAdditionalNote: '',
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

  const { data: rejecedRfqList } = useQuery(GET_REJECTED_RFQ_LIST, {
    variables: {
      // sellerId: currentSeller,
      // for displaying hte data use static id
      sellerId: 'b6b3b800-f67e-4e98-9936-9e670e026caf',
      filter: {
        asc: true,
      },
    },
  });

  useEffect(() => {
    if (rejecedRfqList) {
      fetchDetails();
    }
  }, [rejecedRfqList]);

  const fetchDetails = () => {
    try {
      setShowSpinner(true);
      const res = rejecedRfqList?.getRejectedRFQList?.data;
      if (res) {
        const matchedItem = res.find((item: any) => item.id === id);
        // setRfqDetails(matchedItem);
        setRfqStatus(matchedItem?.status);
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

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  const { data: productInfo, loading } = useQuery(RFQ_BY_QUOTE_ID, {
    variables: {
      rfqId: id,
      status: 'REJECTED',
    },
  });

  useEffect(() => {
    if (productInfo) {
      fetchProductInfo();
    }
  }, [productInfo]);

  const fetchProductInfo = () => {
    setShowSpinner(true);
    try {
      const res = productInfo?.getProductByQuoteID?.data;
      setRfqDetails(productInfo?.getProductByQuoteID?.data);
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
          productAdditionalNote: res?.additionalNotes,
          estimatedPreparationTime: res?.estimateTime,
          furtherNegotiationPossible:
            res?.furtherNegotiationPossible === true ? 'Yes' : 'No',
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

  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card_header">
                <Spinner show={showSpinner || loading}>
                  <div className="profile_header">
                    <div className="d-flex align-items-center">
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle">
                        Rejected/Cancelled RFQs
                      </h5>
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="mt-2">
                      <h3 className="mb-2 mt-4 ">RFQ/Product Details</h3>

                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> RFQ ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.id ? rfqDetails?.id : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> Quotation ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.quoteId
                                  ? rfqDetails?.quoteId
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Quote Rejected on</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.updatedAt
                                  ? moment(rfqDetails?.updatedAt).format(
                                      'MM/DD/YYYY HH:mm:ss'
                                    )
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Product Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.productName
                                  ? rfqDetails?.productName
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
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
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">
                                Integrity Tracker Required
                              </p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">
                                {rfqDetails?.integrityTracker
                                  ? rfqDetails?.integrityTracker
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">RFQ Raised Date</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {' '}
                                {rfqDetails?.createdAt
                                  ? moment(rfqDetails?.createdAt).format(
                                      'MM/DD/YYYY HH:mm:ss'
                                    )
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Qty for Quote</p>
                            </div>
                            {/* static data */}
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.quantity
                                  ? `${rfqDetails?.quantity} ${rfqDetails?.unit}`
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Estimated Price</p>
                            </div>
                            {/* static data */}
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.productUnitPrice &&
                                rfqDetails?.quantity
                                  ? `$ ${(
                                      rfqDetails?.productUnitPrice *
                                      rfqDetails?.quantity
                                    )?.toFixed(2)}`
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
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
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">
                                Expected Ready For Pick Up (Days)
                              </p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">
                                {rfqDetails?.estimateTime
                                  ? rfqDetails?.estimateTime
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {rfqDetails?.additionalNotes ? (
                        <div className="row">
                          <h5 className="mb-2 mt-4">
                            Additional Notes by Buyer
                          </h5>
                          <div className="col-md-12">
                            <p className="tit-2-a">
                              {rfqDetails?.additionalNotes}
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
                              <p className="tit-8">Joined World TradeX</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.createdAt
                                  ? moment(businessDetails?.createdAt).format(
                                      'YYYY'
                                    )
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Delivery Address</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessAddress?.address_line1
                                  ? `${businessAddress.address_line1},`
                                  : 'N/A'}
                                {businessAddress?.address_line2 &&
                                  `${businessAddress.address_line2}, `}
                                {businessAddress?.city &&
                                  `${businessAddress.city}, `}
                                {businessAddress?.state &&
                                  `${businessAddress.state}, `}
                                {businessAddress?.country &&
                                  `${businessAddress.country}, `}
                                {businessAddress?.postal_code &&
                                  `${businessAddress.postal_code}`}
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
                                value={formData?.productQuotePrice}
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
                                value={formData?.estimatedInvoiceAmount}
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
                                              Length
                                            </label>
                                            <input
                                              type="text"
                                              id="length"
                                              className="form-control "
                                              placeholder="Length"
                                              disabled
                                              value={
                                                packageItem.dimension.length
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
                                              type="text"
                                              id="width"
                                              className="form-control"
                                              placeholder="Width"
                                              disabled
                                              value={
                                                packageItem.dimension.width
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
                                              type="text"
                                              id="height"
                                              className="form-control"
                                              placeholder="Height"
                                              disabled
                                              value={
                                                packageItem.dimension.height
                                              }
                                            />
                                          </div>
                                          <select
                                            className="input-group-text dropdown_small_screen"
                                            id="lengthUnit"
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
                                              className="text-start"
                                              selected={
                                                'CM' ===
                                                packageItem.dimension.unit
                                              }
                                            >
                                              CM
                                            </option>
                                            <option
                                              value="in"
                                              className="text-start"
                                              selected={
                                                ('INCH' || 'in') ===
                                                packageItem.dimension.unit
                                              }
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
                                              disabled
                                              value={
                                                packageItem.weight.noOfboxes
                                              }
                                            />
                                            <select
                                              className="input-group-text dropdown_small_screen"
                                              id="weightUnit"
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
                                            disabled
                                            value={packageItem.numberOfBoxes}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        ' '
                      )}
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
                                  formData.furtherNegotiationPossible === 'Yes'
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
                                  formData.furtherNegotiationPossible === 'No'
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
                    {rfqDetails?.reason ? (
                      <div className="row footer_descp">
                        <h5 className="mb-2 mt-4 tit-12">
                          Reason for Rejection
                        </h5>
                        <div className="col-md-12">
                          <p className="tit-2-a product_info">
                            {rfqDetails?.reason}
                          </p>
                        </div>
                      </div>
                    ) : (
                      ''
                    )}
                  </div>
                </Spinner>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RejectedRfqViewQuote;
