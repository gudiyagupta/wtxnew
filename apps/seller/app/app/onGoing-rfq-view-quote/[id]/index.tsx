/* eslint-disable @typescript-eslint/no-empty-function */
'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';
import { Formik } from 'formik';
import parse from 'html-react-parser';
// import article from '../../../../assets/article.png';
// import galleryBlack from '../../../../assets/galleryBlack.png';
// import pdfPic from '../../../../assets/picture_as_pdf.png';
// import download from '../../../../assets/Download.png';

// static imports
import backButton from '../../../../assets/Chevron-left.png';
import trash from '../../../../assets/trash.png';
import {
  GET_ONGOING_ACCEPRED_QUOTE_DETAIL,
  GET_ONGOING_RFQ_LIST,
  RFQ_BY_QUOTE_ID,
} from '../../../../graphql/queries/rfq';
import { GET_PRODUCTS } from '../../../../graphql/queries/product';
import {
  GET_TOTAL_COST,
  ONGOING_RFQ_SEND_QUOTE_FORM,
  ONGOING_RFQ_UPDATE,
} from '../../../../graphql/mutation/rfq';
import rfqQuoteFormValidation from '../../../../validations/rfqQuoteFormValidation';
import { formatDate, getFileType } from 'apps/seller/utils/functions';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import { trackMixpanelEvent } from 'apps/seller/utils';
import Filters from '../../../../components/modal/view-full-screen';
import { TRACK_ONGOING_RFQ_QUOTE_UPDATE } from 'apps/seller/constants';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { RecommendedDimensions } from 'apps/seller/components';
// import { handleDownload } from '../../../../../seller/utils/functions';

interface RfqProps {
  id: string;
  isFutureHarvest: boolean;
  futureHarvestDateRange:{
    startDate: string;
    endDate: string;
  };
  productName: string;
  createdAt: string;
  updateAt: string;
  quantity: number;
  unit: string;
  detailRequirements: string;
  expiryDate: string;
  integrityTracker: boolean;
  HSNCode: string;
  estimateTime: string;
  additionalNotes: string;
  buyerName: string;
  quoteId: string;
  reason: string;
  categoryName: string;
  subCategoryName: string;
  updatedAt: string;
  productUnitPrice: number;
  isSampleOrder?: boolean;
  sampleDescription?: string;
  customizationDetails?: any;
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

const OngoingRfqSumbitQuote = (props: any) => {
  const { id } = useParams();
  const ref: any = useRef(null);
  const [sendForm] = useMutation(ONGOING_RFQ_SEND_QUOTE_FORM);
  const [updateForm] = useMutation(ONGOING_RFQ_UPDATE);
  // get total cost
  const [getTotalCost] = useMutation(GET_TOTAL_COST);

  const [error, setError] = useState('');
  const [showSpinner, setShowSpinner] = useState(false);
  const [rfqStatus, setRfqStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [rfqDetails, setRfqDetails] = useState<RfqProps>();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [trackerDetailsError, setTrackerDetailsError] = useState('');
  const [bankList, setBankList] = useState([]);
  const [open, setOpen] = useState<boolean>(false);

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
    minOrderQuantity: '',
    noOfPallets: '',
    BoxesPerPallet: '',
    TrackerPerPallet: '',
    TrackersRequired: '',
    trackerCost: '',
  });

  // state to handle is update form
  const [isUpdating, setIsUpdating] = useState(false);
  const [productId, setProductId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('');
  const [productList, setProductList] = useState<any>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchParams = useSearchParams();
  const rfqType = searchParams.get('type');

  // get product list
  const { data, refetch: refetchGetProduct } = useQuery(GET_PRODUCTS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });

  const productListData = data?.getProductsBySellerId?.data;

  useEffect(() => {
    if (productListData) {
      setProductList(productListData);
    }
  }, [productListData]);

  // fetch plaid details
  const { data: bankListData } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });
  const {
    data: productInfo,
    loading: getRfqLoading,
    refetch: refetchRfqByQuote,
  } = useQuery(GET_ONGOING_ACCEPRED_QUOTE_DETAIL, {
    variables: {
      rfqId: id,
      status: rfqType === 'InvitedRFQ' ? 'INVITE' : 'OPEN',
    },
    skip: !id,
    fetchPolicy: 'network-only',
  });

  const matchedItem = productInfo?.getProductByQuoteID?.data;
  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);

  // function to call api - get total cost
  const handleGetTotalCost = async () => {
    const { data } = await getTotalCost({
      variables: {
        input: {
          pallets: parseFloat(formData?.noOfPallets),
          boxesPerPallet: parseFloat(formData?.BoxesPerPallet),
          trackerPerPallet: parseFloat(formData?.TrackerPerPallet),
          trackerRequired: parseFloat(formData?.TrackersRequired),
        },
      },
    });
    if (data?.getTotalCost?.success) {
      setFormData((prev: any) => ({
        ...prev,
        trackerCost: data?.getTotalCost?.data?.totalTrackerCost,
      }));
    } else {
      toast.error(data?.getTotalCost?.message);
    }
  };

  const addPackage = () => {
    const newPackage = {
      id: packages.length + 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    };
    setPackages([...packages, newPackage]);
  };

  const removePackage = (index: any) => {
    const updatedPackages = packages.filter((_, i) => i !== index);
    setPackages(updatedPackages);
  };

  const handleDimensionChange = (
    index: number,
    key: keyof Dimension,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index].dimension[key] = value;
    setPackages(updatedPackages);
  };

  const handleWeightChange = (
    index: number,
    key: keyof Weight,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index].weight[key] = value;
    setPackages(updatedPackages);
  };

  const handleNumberOfBoxesChange = (index: number, value: string) => {
    const updatedPackages = [...packages];
    updatedPackages[index].numberOfBoxes = value;
    setPackages(updatedPackages);
  };

  const handleFurtherNegotiationChange = (e: any) => {
    setFormData({
      ...formData,
      furtherNegotiationPossible: e.target.value,
    });
  };

  const router = useRouter();

  // api call - get total cost
  useEffect(() => {
    setTrackerDetailsError('');
    if (
      formData?.noOfPallets &&
      formData?.BoxesPerPallet &&
      formData?.TrackerPerPallet &&
      formData?.TrackersRequired
    ) {
      handleGetTotalCost();
    } else {
      setFormData((prev: any) => ({
        ...prev,
        trackerCost: '',
      }));
    }
  }, [
    formData?.noOfPallets,
    formData?.BoxesPerPallet,
    formData?.TrackerPerPallet,
    formData?.TrackersRequired,
  ]);

  // update value of tracker required
  useEffect(() => {
    if (isUpdating) {
      if (formData?.noOfPallets && formData?.TrackerPerPallet) {
        setFormData((prev: any) => ({
          ...prev,
          TrackersRequired:
            parseInt(formData?.noOfPallets) *
            parseInt(formData?.TrackerPerPallet),
        }));
      } else {
        setFormData((prev: any) => ({
          ...prev,
          TrackersRequired: '',
        }));
      }
    }
  }, [formData?.noOfPallets, formData?.TrackerPerPallet]);

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  useEffect(() => {
    if (matchedItem) {
      fetchDetails(matchedItem);
    }
  }, [matchedItem]);

  // function to set rfqDetails from ongoing list
  const fetchDetails = (matchedItem: any) => {
    try {
      setShowSpinner(true);

      setRfqStatus(matchedItem?.status);
      setRfqDetails(matchedItem);
      setBusinessDetails(matchedItem?.buyerData);
      setBusinessAddress(matchedItem?.buyerData?.address[0]);
      setShowSpinner(false);
      setFormData({
        ...formData,
        product: matchedItem?.productId,
      });
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  // function to validate tracker requirements data
  const validateTrackerData = (values: any) => {
    if (rfqDetails?.integrityTracker === true) {
      // if integrityTracker is true -> compulsory
      if (
        !values?.noOfPallets ||
        !values?.BoxesPerPallet ||
        !values?.TrackerPerPallet ||
        !values?.TrackersRequired ||
        !formData?.trackerCost
      ) {
        setTrackerDetailsError('Tracker Details are required');
        return false;
      }
    } else if (rfqDetails?.integrityTracker === false) {
      // if integrityTracker is false -> fields are optional
      // but if seller still fills any data, all data will be compulsory
      const filledAny =
        values?.noOfPallets ||
        values?.BoxesPerPallet ||
        values?.TrackerPerPallet ||
        values?.TrackersRequired ||
        formData?.trackerCost;
      const filledAll =
        values?.noOfPallets &&
        values?.BoxesPerPallet &&
        values?.TrackerPerPallet &&
        values?.TrackersRequired &&
        formData?.trackerCost;

      if (filledAny && !filledAll) {
        setTrackerDetailsError(
          'Tracker Details are optional for this quote but if any tracker detail is provided, all fields must be filled'
        );
        return false;
      }
    }
    return true;
  };

  // function to handle submit ongoing RFQ send quote form
  const onSubmit = async (values: any, flag: any) => {
    // check for package data
    for (const pkg of packages) {
      if (
        !pkg.dimension.length ||
        !pkg.dimension.height ||
        !pkg.dimension.width ||
        !pkg.dimension.unit ||
        !pkg.weight.noOfboxes ||
        !pkg.weight.unit ||
        !pkg.numberOfBoxes
      ) {
        setError('All fields are required to enter');
        return;
      }
    }

    // check for tracker data validation
    const validateTracker = validateTrackerData(values);
    if (validateTracker === false) {
      return;
    }

    // check if bank details available - required to send quote
    // if (bankList?.length === 0) {
    //   toast.error('please add bank account before sending any quote !');
    //   setTimeout(() => {
    //     window.location.href = '/app/profile';
    //   }, 1000);
    //   return;
    // }

    const toastId = toast.loading('Loading...');

    try {
      setLoading(true);
      const newPackageDimensions = packages.map((obj) => ({
        length: parseFloat(obj.dimension.length),
        height: parseFloat(obj.dimension.height),
        width: parseFloat(obj.dimension.width),
        measurementUnit: obj.dimension.unit,
        weight: parseFloat(obj.weight.noOfboxes),
        unit: obj.weight.unit,
        boxCount: parseFloat(obj.numberOfBoxes),
      }));
      const input: any = {
        categoryId: selectedCategoryId,
        subCategoryId: selectedSubCategoryId,
        productQuotePrice: parseFloat(formData.productQuotePrice),
        productId: formData.product,
        pickUpAddress: {
          zipCode: formData.zipCode,
          state: formData.state,
          country: formData.country,
          city: formData.city,
          addressLine2: formData.addressLine2,
          addressLine1: formData.addressLine1,
        },
        packageDimensions: newPackageDimensions,
        overallPrice: parseFloat(formData.estimatedInvoiceAmount),
        furtherNegotiationPossible:
          formData.furtherNegotiationPossible === 'Yes' ? true : false,
        estimateTime: [parseInt(formData.estimatedPreparationTime)],
        additionalNotes: formData.additionalNotes,
        HSNCode: formData?.hsnCode,
      };

      // check if integrityTracker is true or any tracker data is provided
      const filledAnyTrackerData =
        values?.noOfPallets ||
        values?.BoxesPerPallet ||
        values?.TrackerPerPallet ||
        values?.TrackersRequired ||
        formData?.trackerCost;

      if (rfqDetails?.integrityTracker === true || filledAnyTrackerData) {
        input.trackerData = {
          pallets: parseFloat(values?.noOfPallets),
          boxesPerPallet: parseFloat(values?.BoxesPerPallet),
          trackerPerPallet: parseFloat(values?.TrackerPerPallet),
          trackerRequired: parseFloat(values?.TrackersRequired),
          trackerCost: parseFloat(formData?.trackerCost),
        };
      }

      if (flag === 'update') {
        const { data } = await updateForm({
          variables: {
            rfqId: id,
            input: input,
            sellerId: currentSeller,
          },
        });

        // track mixpanel event
        trackMixpanelEvent(TRACK_ONGOING_RFQ_QUOTE_UPDATE, {
          success: data?.insertOpenRFQQuote?.success,
        });

        if (data?.insertOngoingDiscussionRFQDetailsById?.success === false) {
          toast.error(data?.insertOngoingDiscussionRFQDetailsById?.message);
        } else {
          setIsUpdating(false);
          toast.success(data?.insertOngoingDiscussionRFQDetailsById?.message);
        }
      } else {
        const { data } = await sendForm({
          variables: {
            rfqId: id,
            input: input,
            sellerId: currentSeller,
          },
        });
        if (data?.insertOngoingDiscussionRFQDetailsById?.success === false) {
          toast.error(data?.insertOngoingDiscussionRFQDetailsById?.message);
        } else {
          setIsUpdating(false);
          toast.success(data?.insertOngoingDiscussionRFQDetailsById?.message);
        }
        setTimeout(() => {
          window.location.href = '/app/rfq';
        }, 1000);
        setLoading(false);
      }
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
      console.log(err);
      setLoading(false);
    } finally {
      {
        toast.dismiss(toastId);
        setLoading(false);
      }
    }
  };

  // api - get RFQ by quote ID

  // set form data once we get productInfo
  useEffect(() => {
    if (productInfo) {
      fetchProductInfo(productInfo);
    }
  }, [productInfo]);

  useEffect(() => {
    // productId
    if (data?.getProductsBySellerId?.data && productInfo) {
      const productSelected = data?.getProductsBySellerId?.data.filter(
        (item: any) =>
          item?.id === productInfo?.getProductByQuoteID?.data?.productId
      );

      // selected product
      setSelectedProduct(productSelected);
      setSelectedProductId(productInfo?.getProductByQuoteID?.data?.productId);
      setFormData((prev: any) => ({
        ...prev,
        product: productInfo?.getProductByQuoteID?.data?.productId,
      }));

      // set id of cateogory, sub category
      setSelectedCategoryId(productInfo?.getProductByQuoteID?.data?.categoryId);
      setSelectedSubCategoryId(
        productInfo?.getProductByQuoteID?.data?.subCategoryId
      );
    }
  }, [productInfo, data?.getProductsBySellerId?.data]);

  const fetchProductInfo = (productInfo: any) => {
    setShowSpinner(true);
    try {
      const res = productInfo?.getProductByQuoteID?.data;
      if (res) {
        setFormData({
          ...formData,
          product: res?.productId,
          category: res?.categoryName,
          subCategory: res?.subCategoryName,
          productQuotePrice: parseFloat(res?.productQuotePrice).toFixed(2),
          estimatedInvoiceAmount: parseFloat(res?.overallPrice).toFixed(2),
          addressLine1: res?.pickUpAddress?.addressLine1,
          addressLine2: res?.pickUpAddress?.addressLine2,
          country: res?.pickUpAddress?.country,
          city: res?.pickUpAddress?.city,
          state: res?.pickUpAddress?.state,
          zipCode: res?.pickUpAddress?.zipCode,
          hsnCode: res?.HSNCode,
          estimatedPreparationTime: res?.estimateTime,
          additionalNotes: res?.additionalNotes,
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

  // function to handle update quote on change request
  const handleIsUpdating = async () => {
    // scroll & focus on first editable input
    if (isUpdating === false) {
      await ref?.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
    // if click 'Cancel' - refetch data
    if (isUpdating === true) {
      // refetchOngoingList();
      refetchGetProduct();
      refetchRfqByQuote();
    }
    setIsUpdating(!isUpdating);
    setTimeout(() => {
      ref?.current?.focus();
    }, 200);
  };

  useEffect(() => {
    if (productListData?.length > 0 && selectedProductId) {
      const index = productListData.findIndex(
        (item: any) => item.id === selectedProductId
      );

      setSelectedIndex(index !== -1 ? index : 0);
    }
  }, [selectedProductId]);

  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card_header">
                <Spinner show={showSpinner || getRfqLoading}>
                  <div className="profile_header">
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center">
                        <img
                          src={backButton.src}
                          alt="close"
                          className="cursor-pointer"
                          onClick={() => router.back()}
                        />
                        <h5 className="my-3 ml-2" id="exampleModalLongTitle">
                          Ongoing RFQ
                        </h5>
                      </div>
                      {productInfo?.getProductByQuoteID?.data?.changeRequest
                        ?.length > 0 &&
                        productInfo?.getProductByQuoteID?.data
                          ?.furtherNegotiationPossible && (
                          <button
                            className="btn btn-submit mb-1"
                            disabled={loading}
                            type="submit"
                            onClick={handleIsUpdating}
                          >
                            {!isUpdating ? 'Update Quote' : 'Cancel'}
                          </button>
                        )}
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="mt-2">
                      <div className="d-flex justify-content-between align-items-baseline mb-2 mt-4">
                        <h3>RFQ/Product Details</h3>
                        {rfqDetails?.isSampleOrder && (
                          <button
                            className="bg-light-info border-0 mx-4 order_sample_tag text-black"
                            disabled
                          >
                            Sample Product
                          </button>
                        )}
                      </div>

                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> RFQ ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">{id}</p>
                            </div>
                          </div>

                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> Quotation ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.quoteId
                                  ? `${rfqDetails?.quoteId}`
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Quote Sent On</p>
                            </div>

                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.updatedAt
                                  ? formatDate(rfqDetails?.updatedAt)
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
                                {' '}
                                {rfqDetails?.productName
                                  ? rfqDetails?.productName
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          {rfqStatus !== 'Open' && (
                            <>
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
                            </>
                          )}

                          {rfqStatus === 'Open' && (
                            <>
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

                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Qty for Quote</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-11">
                                    {rfqDetails?.quantity
                                      ? `${rfqDetails?.quantity} ${rfqDetails?.unit}`
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </>
                          )}
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">
                                Integrity Tracker Required
                              </p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">
                                {rfqDetails?.integrityTracker === true
                                  ? 'Yes'
                                  : rfqDetails?.integrityTracker === false
                                    ? 'No'
                                    : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="col-12 col-md-6 col-lg-5">
                          {rfqStatus !== 'Open' && (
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
                          )}
                          {rfqStatus !== 'Open' && (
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
                          )}
                          {rfqStatus !== 'Open' && (
                            <>
                              {/* price */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Expected Price</p>
                                </div>

                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {rfqDetails?.productUnitPrice &&
                                      rfqDetails?.quantity
                                      ? `$${(
                                        rfqDetails?.productUnitPrice *
                                        rfqDetails?.quantity
                                      ).toFixed(2)}`
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              {/* hsn */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">HS Code</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {rfqDetails?.HSNCode
                                      ? rfqDetails?.HSNCode
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              {/* days */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">
                                    Expected Ready For Pick Up (Days)
                                  </p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-1">
                                    {' '}
                                    {formData?.estimatedPreparationTime
                                      ? formData?.estimatedPreparationTime
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">
                                    Product Type
                                  </p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-1">
                                    {' '}
                                    {rfqDetails?.isFutureHarvest === true 
                                      ? 'Future Listing' : rfqDetails?.isFutureHarvest === false ? 'Current Listing' : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">
                                    Harvested Date Range
                                  </p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-1">
                                    {' '}
                                    {rfqDetails?.futureHarvestDateRange?.startDate && rfqDetails?.futureHarvestDateRange?.endDate ? `${rfqDetails?.futureHarvestDateRange?.startDate} - ${rfqDetails?.futureHarvestDateRange?.endDate}` : 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {rfqDetails?.sampleDescription ||
                        rfqDetails?.additionalNotes ? (
                        <div className="row">
                          <h5 className="mb-2 mt-4">
                            {rfqDetails?.isSampleOrder
                              ? 'Customization Details'
                              : ''}
                          </h5>
                          {rfqDetails?.isSampleOrder ? (
                            <div className="col-md-12">
                              <p className="">
                                {rfqDetails?.isSampleOrder
                                  ? rfqDetails?.sampleDescription
                                  : ''}
                              </p>
                            </div>
                          ) : (
                            <>
                              <div className="container-fluid mt-5">
                                <div className="row align-items-center">
                                  <div className="col-md-12 col-xs-12">
                                    <div className="d-flex justify-content-between align-items-center mb-0 fw-bold text-dark">
                                      <h5 className="mb-2 mt-4">
                                        Additional Notes By Buyer
                                      </h5>
                                      <button
                                        className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                                        onClick={() => setOpen(true)}
                                        disabled={
                                          !rfqDetails?.additionalNotes ||
                                          rfqDetails?.additionalNotes?.length <
                                          300
                                        }
                                      >
                                        View on Full Screen
                                      </button>
                                    </div>
                                    <div className="note-parse-html">
                                      {(rfqDetails?.additionalNotes &&
                                        parse(rfqDetails?.additionalNotes)) ||
                                        'N/A'}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      ) : (
                        ''
                      )}
                      {/* attached */}
                      {rfqDetails?.isSampleOrder &&
                        rfqDetails?.customizationDetails?.length > 0 && (
                          <div className="mb-3 ">
                            <label className="" htmlFor="name">
                              <span className="tit-1">
                                <b>Attached</b>
                              </span>
                            </label>
                            <div className="d-flex gap-2 overflow-auto">
                              {rfqDetails?.customizationDetails?.map(
                                (item: any, index: any) => {
                                  const fileType = getFileType(item?.url);
                                  let fileIcon = '';

                                  // Assign appropriate icons based on file type
                                  if (fileType === 'image') {
                                    fileIcon = item.url;
                                  } else if (fileType === 'pdf') {
                                    fileIcon =
                                      'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png';
                                  } else if (fileType === 'doc') {
                                    fileIcon =
                                      'https://cdn-icons-png.flaticon.com/512/3997/3997559.png';
                                  }
                                  return (
                                    <>
                                      <a
                                        key={index}
                                        href={item.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <img
                                          src={fileIcon}
                                          alt={
                                            fileType === 'image'
                                              ? 'attached-image'
                                              : fileType.toUpperCase()
                                          }
                                          height={100}
                                          width={100}
                                        />
                                      </a>
                                    </>
                                  );
                                }
                              )}
                            </div>
                          </div>
                        )}

                      {/* detail Requirements - open RFQ */}
                      {rfqDetails?.detailRequirements ? (
                        <div className="row">
                          <h5 className="mb-2 mt-4">
                            Additional Notes by Buyer
                          </h5>
                          <div className="col-md-12">
                            <p className="tit-2-a">
                              {rfqDetails?.detailRequirements}
                            </p>
                          </div>
                        </div>
                      ) : (
                        ''
                      )}

                      {/* update once done by backend */}
                      {/* attachments of open RFQ */}
                      {/* {attachments && attachments?.length > 0 ? (
                          <div className="rfq_attachents">
                            <p className="tit-7 ms-0">Attachments</p>
                            {attachments?.map((item, index) => (
                              <div
                                key={index}
                                className="col-lg-3 col-md-4 d-flex mt-2  col-9"
                              >
                                <div className='d-flex'>
                                  
                                {item?.type === 'type' ? (
                                  <img
                                    src={galleryBlack.src}
                                    className="rfq_images"
                                    alt="gallery"
                                  />
                                ) : item?.type === 'pdf' ? (
                                  <img
                                    src={pdfPic.src}
                                    className="rfq_images"
                                    alt="gallery"
                                  />
                                ) : item?.type === 'article' ? (
                                  <img
                                    src={article.src}
                                    className="rfq_images"
                                    alt="gallery"
                                  />
                                ) : (
                                  <img
                                    src={galleryBlack.src}
                                    className="rfq_images"
                                    alt="gallery"
                                  />
                                )}

                                </div>
                                <div className='d-flex justify-content-between'>
                                <p className="mb-0 ms-2 me-8 product_info">
                                  {item?.name}
                                </p>
                                <img
                                  src={download.src}
                                  className="rfq_images cursor-pointer"
                                  alt="gallery"
                                  onClick={() =>
                                    handleDownload(item?.url, item?.name)
                                  }
                                />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          ''
                        )} */}
                      <Formik
                        initialValues={formData}
                        enableReinitialize
                        validationSchema={rfqQuoteFormValidation}
                        onSubmit={(e) => {
                          onSubmit(e, 'update');
                        }}
                      >
                        {({
                          values,
                          errors,
                          touched,
                          handleChange,
                          handleSubmit,
                        }) => (
                          <form onSubmit={handleSubmit}>
                            <h3 className="mb-2 mt-4">User Details</h3>
                            <div className="row">
                              <div className="col-12 col-md-6 col-lg-5">
                                <div className="row">
                                  <div className="col-md-6 col-6">
                                    <p className="tit-8">Full Name</p>
                                  </div>
                                  <div className="col-md-6 col-6">
                                    <p className="tit-2-a">
                                      {' '}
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
                                      {' '}
                                      {businessDetails?.createdAt
                                        ? formatDate(
                                          businessDetails?.createdAt,
                                          'YYYY'
                                        )
                                        : 'N/A'}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="col-12 col-md-6 col-lg-5">
                                <div className="row">
                                  <div className="col-md-6 col-6">
                                    <p className="tit-8">
                                      Business Contact No.
                                    </p>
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
                                {/* static data */}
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
                            <h3 className="mb-2 mt-4">
                              Enter details for Quote
                            </h3>
                            <div className="row">
                              <div className="col-12 col-md-6 col-lg-5 mt-3">
                                {rfqStatus === 'Open' && (
                                  <>
                                    {/* Select Product */}
                                    <div className="row mb-2">
                                      <div className="col-md-12">
                                        <label className="tit-2-a">
                                          Select Product
                                        </label>
                                        <select
                                          className="form-select"
                                          aria-label="Default select example"
                                          onChange={(e) => {
                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                            setFormData((prev: any) => ({
                                              ...prev,
                                              product: e.target.value,
                                            }));
                                            setProductId(e.target.value);
                                          }}
                                          name="product"
                                          disabled
                                        >
                                          <option>Select Product</option>
                                          {productList?.map(
                                            (item: any, index: any) => (
                                              <option
                                                value={item.id}
                                                key={index}
                                                selected={
                                                  index === selectedIndex
                                                }
                                              >
                                                {item.productName
                                                  ? item.productName
                                                  : ''}
                                              </option>
                                            )
                                          )}
                                        </select>
                                        {errors.product && touched.product && (
                                          <p className="text-danger">
                                            {errors.product}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    {/* Category */}
                                    <div className="row mb-2">
                                      <div className="col-md-12">
                                        <label className="tit-2-a">
                                          Category
                                        </label>
                                        <input
                                          type="text"
                                          id="category"
                                          className="form-control custom-input"
                                          name="category"
                                          value={formData?.category}
                                          disabled
                                        />
                                        {errors.category &&
                                          touched.category && (
                                            <p className="text-danger">
                                              {errors.category}
                                            </p>
                                          )}
                                      </div>
                                    </div>
                                    {/* Sub-Category */}
                                    <div className="row mb-2">
                                      <div className="col-md-12">
                                        <label className="tit-2-a">
                                          Sub-Category
                                        </label>
                                        <input
                                          type="text"
                                          id="subCategory"
                                          className="form-control custom-input"
                                          name="subCategory"
                                          value={formData?.subCategory}
                                          // disabled={
                                          //   selectedSubCategory ? true : false
                                          // }
                                          disabled
                                        />
                                        {errors.subCategory &&
                                          touched.subCategory && (
                                            <p className="text-danger">
                                              {errors.subCategory}
                                            </p>
                                          )}
                                      </div>
                                    </div>
                                  </>
                                )}
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Product Quote Price ($)
                                    </label>
                                    <input
                                      ref={ref}
                                      type="number"
                                      id="productQuotePrice"
                                      className="form-control custom-input"
                                      name="productQuotePrice"
                                      value={formData?.productQuotePrice}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          productQuotePrice: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                      onWheel={(e) => e.currentTarget.blur()}
                                    />
                                    {errors.productQuotePrice &&
                                      touched.productQuotePrice && (
                                        <p className="text-danger">
                                          {errors.productQuotePrice}
                                        </p>
                                      )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Overall Estimated Invoice amount ($)
                                    </label>
                                    <input
                                      type="number"
                                      id="estimatedInvoiceAmount"
                                      className="form-control custom-input"
                                      name="estimatedInvoiceAmount"
                                      value={formData?.estimatedInvoiceAmount}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          estimatedInvoiceAmount:
                                            e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                      onWheel={(e) => e.currentTarget.blur()}
                                    />
                                    {errors.estimatedInvoiceAmount &&
                                      touched.estimatedInvoiceAmount && (
                                        <p className="text-danger">
                                          {errors.estimatedInvoiceAmount}
                                        </p>
                                      )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Estimated Preparation Time (Days)
                                    </label>
                                    <input
                                      type="number"
                                      id="estimatedPreparationTime"
                                      className="form-control custom-input"
                                      name="estimatedPreparationTime"
                                      value={formData?.estimatedPreparationTime}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          estimatedPreparationTime:
                                            e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                      min={1}
                                      step={1}
                                      onWheel={(e) => e.currentTarget.blur()}
                                    />
                                    {errors.estimatedPreparationTime &&
                                      touched.estimatedPreparationTime && (
                                        <p className="text-danger">
                                          {errors.estimatedPreparationTime}
                                        </p>
                                      )}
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
                                      id="addressLine1"
                                      placeholder="Address Line 1"
                                      className="form-control custom-input"
                                      name="addressLine1"
                                      value={formData?.addressLine1}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          addressLine1: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                    />
                                    {errors.addressLine1 &&
                                      touched.addressLine1 && (
                                        <p className="text-danger">
                                          {errors.addressLine1}
                                        </p>
                                      )}
                                    <input
                                      type="text"
                                      id="addressLine2"
                                      name="addressLine2"
                                      placeholder="Address Line 2"
                                      className="form-control custom-input mt-3"
                                      value={formData?.addressLine2}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          addressLine2: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                    />
                                    {errors.addressLine2 &&
                                      touched.addressLine2 && (
                                        <p className="text-danger">
                                          {errors.addressLine2}
                                        </p>
                                      )}
                                    <input
                                      type="text"
                                      id="country"
                                      className="form-control custom-input mt-3"
                                      name="country"
                                      placeholder="Country"
                                      value={formData?.country}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          country: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                    />
                                    {errors.country && touched.country && (
                                      <p className="text-danger">
                                        {errors.country}
                                      </p>
                                    )}
                                    <input
                                      type="text"
                                      id="city"
                                      name="city"
                                      placeholder="City"
                                      className="form-control custom-input mt-3"
                                      value={formData?.city}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          city: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                    />
                                    {errors.city && touched.city && (
                                      <p className="text-danger">
                                        {errors.city}
                                      </p>
                                    )}
                                    <input
                                      type="text"
                                      id="state"
                                      className="form-control custom-input mt-3"
                                      name="state"
                                      placeholder="State"
                                      value={formData?.state}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          state: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                    />
                                    {errors.state && touched.state && (
                                      <p className="text-danger">
                                        {errors.state}
                                      </p>
                                    )}
                                    <input
                                      type="number"
                                      id="description"
                                      className="form-control custom-input mt-3"
                                      name="zipCode"
                                      placeholder="Zip Code"
                                      value={formData?.zipCode}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          zipCode: e.target.value,
                                        }));
                                      }}
                                      disabled={!isUpdating}
                                      onWheel={(e) => e.currentTarget.blur()}
                                    />
                                    {errors.zipCode && touched.zipCode && (
                                      <p className="text-danger">
                                        {errors.zipCode}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="row">
                              <div className="col-12 col-md-12 col-lg-12 mt-3">
                                <div className="row mb-2">
                                  <div className="">
                                    <h5 className="mt-5">
                                      Package dimension/weight
                                      <span className="text-danger">*</span>
                                      <Tooltip>
                                        <RecommendedDimensions />
                                      </Tooltip>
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
                                                  value={
                                                    packageItem.dimension.length
                                                  }
                                                  
                                                  onChange={(e) =>
                                                    handleDimensionChange(
                                                      index,
                                                      'length',
                                                      e.target.value
                                                    )
                                                  }
                                                  disabled={!isUpdating}
                                                  onWheel={(e) =>
                                                    e.currentTarget.blur()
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
                                                  value={
                                                    packageItem.dimension.width
                                                  }
                                                  onChange={(e) =>
                                                    handleDimensionChange(
                                                      index,
                                                      'width',
                                                      e.target.value
                                                    )
                                                  }
                                                  disabled={!isUpdating}
                                                  onWheel={(e) =>
                                                    e.currentTarget.blur()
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
                                                  value={
                                                    packageItem.dimension.height
                                                  }
                                                  onChange={(e) =>
                                                    handleDimensionChange(
                                                      index,
                                                      'height',
                                                      e.target.value
                                                    )
                                                  }
                                                  disabled={!isUpdating}
                                                  onWheel={(e) =>
                                                    e.currentTarget.blur()
                                                  }
                                                />
                                              </div>
                                              <select
                                                className="input-group-text dropdown_small_screen"
                                                id="lengthUnit"
                                                onChange={(e) =>
                                                  handleDimensionChange(
                                                    index,
                                                    'unit',
                                                    e.target.value
                                                  )
                                                }
                                                value={
                                                  packageItem.dimension.unit
                                                }
                                                disabled={!isUpdating}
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
                                                  onChange={(e) =>
                                                    handleWeightChange(
                                                      index,
                                                      'noOfboxes',
                                                      e.target.value
                                                    )
                                                  }
                                                  disabled={!isUpdating}
                                                  onWheel={(e) =>
                                                    e.currentTarget.blur()
                                                  }
                                                />
                                                <select
                                                  className="input-group-text dropdown_small_screen"
                                                  id="weightUnit"
                                                  // value={"KG"  ? packageItem.weight.unit : "LBS"}
                                                  onChange={(e) =>
                                                    handleWeightChange(
                                                      index,
                                                      'unit',
                                                      e.target.value
                                                    )
                                                  }
                                                  value={
                                                    packageItem?.weight?.unit
                                                  }
                                                  disabled={!isUpdating}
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
                                                No. of Boxes
                                              </label>
                                              <input
                                                type="number"
                                                id="boxes"
                                                className="form-control"
                                                value={
                                                  packageItem.numberOfBoxes
                                                }
                                                onChange={(e) =>
                                                  handleNumberOfBoxesChange(
                                                    index,
                                                    e.target.value
                                                  )
                                                }
                                                disabled={!isUpdating}
                                                onWheel={(e) =>
                                                  e.currentTarget.blur()
                                                }
                                              />
                                            </div>
                                          </div>
                                          {/* Put delete and other icon here...  */}
                                          {/* This one is for smaller devices... */}
                                          <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end">
                                            <img
                                              src={trash.src}
                                              onClick={
                                                isUpdating
                                                  ? () => removePackage(index)
                                                  : () => { }
                                              }
                                              className={
                                                isUpdating
                                                  ? 'cursor-pointer'
                                                  : 'cursor_default'
                                              }
                                            />
                                          </div>
                                          {/* This one is for bigger screens... */}
                                          <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                            <img
                                              src={trash.src}
                                              alt="del icon"
                                              onClick={
                                                isUpdating
                                                  ? () => removePackage(index)
                                                  : () => { }
                                              }
                                              className={
                                                isUpdating
                                                  ? 'd-block'
                                                  : 'd-none'
                                              }
                                            />
                                          </div>
                                        </div>
                                      </>
                                    ))}
                                    <div
                                      className={`col-3 d-flex my-4 tit-11 package_container ${!isUpdating ? 'd-none' : 'd-block'
                                        }`}
                                      onClick={
                                        isUpdating
                                          ? () => addPackage()
                                          : () => { }
                                      }
                                    >
                                      <i className="bi bi-plus mx-2 add_package_icon"></i>
                                      <p className="mb-0 mt-1">
                                        {' '}
                                        Add another package
                                      </p>
                                    </div>
                                    {error && (
                                      <p className="text-danger">{error}</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Tracker Requirements */}
                            <div className="d-flex flex-column">
                              <div className='d-flex align-items-center gap-1'>
                                <h5 className="mt-1">Tracker Requirement</h5>
                                <Tooltip>
                                  At least one tracker is required for each individual pallet.
                                </Tooltip>
                                {rfqDetails?.integrityTracker === false && <div className='bg-secondary py-1 px-2 rounded text-white'>Buyer has set <strong>Integrity Tracker</strong> as 'No'. If you add trackers, you will be responsible for the charges.</div>}
                              </div>
                              <div className="d-flex justify-content-between mt-2">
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
                                    onKeyDown={(event) => {
                                      if (
                                        event.key == '.' ||
                                        event.key === '-'
                                      ) {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        noOfPallets: e.target.value,
                                      }));
                                    }}
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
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
                                    onKeyDown={(event) => {
                                      if (
                                        event.key == '.' ||
                                        event.key === '-'
                                      ) {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        BoxesPerPallet: e.target.value,
                                      }));
                                    }}
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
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
                                    onKeyDown={(event) => {
                                      if (
                                        event.key == '.' ||
                                        event.key === '-'
                                      ) {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        TrackerPerPallet: e.target.value,
                                      }));
                                    }}
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
                                  />
                                </div>
                                {/* Trackers Required */}
                                <div className="d-flex align-items-center overflow_break_word me-1">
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
                                    onKeyDown={(event:any) => {
                                      if (
                                        event.key == '.' ||
                                        event.key === '-'
                                      ) {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        TrackersRequired: e.target.value,
                                      }));
                                    }}
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={true}
                                  />
                                </div>

                                {/* Total Cost $ ={' '}  */}
                                <div className="d-flex align-items-center input=group ">
                                  <div>
                                    Total Cost $ ={' '}
                                    {formData?.trackerCost
                                      ? parseFloat(
                                        formData?.trackerCost
                                      ).toFixed(2)
                                      : '0.00'}
                                  </div>
                                </div>
                              </div>

                              {trackerDetailsError && (
                                <p className="text-danger">
                                  {trackerDetailsError}
                                </p>
                              )}
                            </div>

                            {/* notes */}
                            <div className="row">
                              <h5 className="mb-2 mt-4">Additional Notes</h5>
                              <div className="col-md-12">
                                <div className="notes_descp">
                                  <textarea
                                    className="form-control description"
                                    name="additionalNotes"
                                    value={formData?.additionalNotes}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        additionalNotes: e.target.value,
                                      }));
                                    }}
                                    disabled={!isUpdating}
                                  ></textarea>
                                  {errors.additionalNotes &&
                                    touched.additionalNotes && (
                                      <p className="text-danger">
                                        {errors.additionalNotes}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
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
                                      name="furtherNegotiationPossible"
                                      value="Yes"
                                      checked={
                                        formData.furtherNegotiationPossible ===
                                        'Yes'
                                      }
                                      onChange={handleFurtherNegotiationChange}
                                      className="mx-1"
                                      disabled={!isUpdating}
                                    />
                                    Yes
                                  </label>
                                  <label className="ms-10">
                                    <input
                                      type="radio"
                                      value="No"
                                      name="furtherNegotiationPossible"
                                      checked={
                                        formData.furtherNegotiationPossible ===
                                        'No'
                                      }
                                      onChange={handleFurtherNegotiationChange}
                                      className="mx-1"
                                      disabled={!isUpdating}
                                    />
                                    No
                                  </label>
                                </div>
                                {errors.furtherNegotiationPossible &&
                                  touched.furtherNegotiationPossible && (
                                    <p className="text-danger">
                                      {errors.furtherNegotiationPossible}
                                    </p>
                                  )}
                              </div>
                            </div>
                            <div
                              className={`row mt-8 mb-15 submit_quote_btn ${isUpdating ? 'd-block' : 'd-none'
                                }`}
                            >
                              <div className="col-12 col-12 p-0">
                                <button
                                  className="btn btn-submit"
                                  disabled={loading || !isUpdating}
                                  type="submit"
                                >
                                  {!loading ? (
                                    'Submit Updated Quote'
                                  ) : (
                                    <>
                                      <span
                                        className="spinner-border spinner-border-sm loader-btn"
                                        role="status"
                                        aria-hidden="true"
                                      ></span>
                                      <span className="sr-only">
                                        Loading...
                                      </span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </form>
                        )}
                      </Formik>
                      {open && (
                        <Filters
                          onClose={() => setOpen(false)}
                          content={rfqDetails?.additionalNotes}
                          isParse
                        />
                      )}
                    </div>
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

export default OngoingRfqSumbitQuote;
