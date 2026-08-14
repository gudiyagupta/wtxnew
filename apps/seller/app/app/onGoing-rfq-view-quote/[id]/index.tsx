/* eslint-disable @typescript-eslint/no-empty-function */
'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { RFQDetailsCard, ChangeRequestCard, PageHeader, Badge, QuoteDetailsCard, TransportDetailsCard, AdditionalNotesSummaryCard } from '@wtx/shared/ui';
import { OngoingRfqViewSkeleton } from './OngoingRfqViewSkeleton';
import { Formik } from 'formik';
// static imports
import trash from '../../../../assets/trash.png';
import {
  GET_ONGOING_ACCEPRED_QUOTE_DETAIL,
} from '../../../../graphql/queries/rfq';
import { GET_PRODUCTS, GET_PRODUCT_DETAILS } from '../../../../graphql/queries/product';
import {
  GET_TOTAL_COST,
  ONGOING_RFQ_SEND_QUOTE_FORM,
  ONGOING_RFQ_UPDATE,
} from '../../../../graphql/mutation/rfq';
import rfqQuoteFormValidation from '../../../../validations/rfqQuoteFormValidation';
import { formatDate } from 'apps/seller/utils/functions';
import moment from 'moment';
import Image from 'next/image';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import { trackMixpanelEvent } from 'apps/seller/utils';
import Filters from '../../../../components/modal/view-full-screen';
import { TRACK_ONGOING_RFQ_QUOTE_UPDATE } from 'apps/seller/constants';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { RecommendedDimensions } from 'apps/seller/components';
import Cookies from 'js-cookie';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
import CancelQuoteModal from 'apps/seller/components/modal/cancel-quote-modal';
import { AddSellerQuoteRecommendation } from 'apps/seller/utils/axiosClient';
import BuyerProfileModal from '../../../../components/new-rfq/BuyerProfileModal';
import { formatUnit } from '@wtx/helper';

interface RfqProps {
  id: string;
  preferredLocation?: string;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
  isFutureHarvest: boolean;
  futureHarvestDateRange: {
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
  furtherNegotiationPossible?: boolean;
  sellerName?: string;
  phone?: string;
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
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [attachments, setAttachments] = useState<any[]>();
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
  const [openconfirmation, setOpenConfirmation] = useState(false)
  const [openCancel, setOpenCancel] = useState(false)
  const [QuoteId, setQuoteId] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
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
  const currentProductId = matchedItem?.productId || selectedProductId;

  const { data: productDetailsData } = useQuery(GET_PRODUCT_DETAILS, {
    variables: {
      sellerId: currentSeller,
      productId: currentProductId,
    },
    skip: !currentSeller || !currentProductId,
    fetchPolicy: 'network-only',
  });

  const productDetails = productDetailsData?.getProductDetailsById?.data;
  const isLivestockProduct = useMemo(() => {
    const unitType = String(
      productDetails?.unitType || matchedItem?.unit || ''
    )
      .trim()
      .toLowerCase();
    const productType = String(
      productDetails?.productType ||
        productDetails?.attributes?.productType ||
        matchedItem?.productType ||
        ''
    )
      .trim()
      .toLowerCase();

    return unitType === 'head' || productType === 'livestock';
  }, [
    matchedItem?.productType,
    matchedItem?.unit,
    productDetails?.attributes?.productType,
    productDetails?.productType,
    productDetails?.unitType,
  ]);

  const livestockDetails = useMemo(() => {
    const livestock = productDetails?.livestockAttributes || {};
    return {
      animalType:
        productDetails?.productCategoryName ||
        matchedItem?.categoryName ||
        productDetails?.productType ||
        'N/A',
      breed:
        productDetails?.attributes?.variety ||
        productDetails?.productName ||
        matchedItem?.productName ||
        'N/A',
      totalHeadcountAvailable: productDetails?.stock,
      averageWeightKg: livestock?.averageWeightKg,
      age: livestock?.age,
      ageUnit: livestock?.ageUnit,
      gender: livestock?.gender,
      intendedUse: livestock?.intendedUse,
      vaccinationStatus: livestock?.vaccinationStatus,
      lastVetCheckDate: livestock?.lastVetCheckDate,
      healthConditionDescription: livestock?.healthConditionDescription,
      healthCertificates: livestock?.healthCertificates,
    };
  }, [
    matchedItem?.categoryName,
    matchedItem?.productName,
    productDetails?.attributes?.variety,
    productDetails?.livestockAttributes,
    productDetails?.productCategoryName,
    productDetails?.productName,
    productDetails?.productType,
    productDetails?.stock,
  ]);

  // Calculate expiry status and days left
  const getExpiryStatus = () => {
    if (!rfqDetails?.expiryDate) return null;

    const expiryDate = new Date(rfqDetails.expiryDate);
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);

    const diffTime = expiryDate.getTime() - currentDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const isExpired = diffDays < 0;

    return {
      isExpired,
      daysLeft: isExpired ? 0 : diffDays,
    };
  };

  const expiryStatus = getExpiryStatus();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isDropdownOpen && !target.closest('[data-dropdown-container]')) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);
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
    if (isLivestockProduct) {
      setFormData((prev: any) => ({
        ...prev,
        trackerCost: '',
      }));
      return;
    }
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
    isLivestockProduct,
  ]);

  // update value of tracker required
  useEffect(() => {
    if (isLivestockProduct) return;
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
  }, [formData?.noOfPallets, formData?.TrackerPerPallet, isLivestockProduct, isUpdating]);

  useEffect(() => {
    const getToken = Cookies.get('userId');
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
      setAttachments(matchedItem?.attachments || []);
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
    if (isLivestockProduct) {
      return true;
    }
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
    if (!isLivestockProduct) {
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
      const packageData = !isLivestockProduct
        ? packages.map((obj) => ({
            packageType: 'Box',
            boxDimensions: {
              dimensionUnit: obj.dimension.unit || null,
              length: parseFloat(obj.dimension.length) || null,
              width: parseFloat(obj.dimension.width) || null,
              height: parseFloat(obj.dimension.height) || null,
              weightUnit: obj.weight.unit || null,
              weightPerBox: parseFloat(obj.weight.noOfboxes) || null,
              numberOfBoxes: parseFloat(obj.numberOfBoxes) || null,
            },
            bagDimensions: null,
            barrelDimensions: null,
            containerDimensions: null,
          }))
        : [];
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
        overallPrice: parseFloat(formData.estimatedInvoiceAmount),
        furtherNegotiationPossible:
          formData.furtherNegotiationPossible === 'Yes' ? true : false,
        estimateTime: [parseInt(formData.estimatedPreparationTime)],
        additionalNotes: formData.additionalNotes,
        HSNCode: formData?.hsnCode,
      };
      if (!isLivestockProduct) {
        input.packageData = packageData;
      }

      // check if integrityTracker is true or any tracker data is provided
      const filledAnyTrackerData =
        values?.noOfPallets ||
        values?.BoxesPerPallet ||
        values?.TrackerPerPallet ||
        values?.TrackersRequired ||
        formData?.trackerCost;

      if (
        !isLivestockProduct &&
        (rfqDetails?.integrityTracker === true || filledAnyTrackerData)
      ) {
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
        AddSellerQuoteRecommendation({
          rfqId: id,
          quoteId: data?.insertOngoingDiscussionRFQDetailsById?.quoteId,
          rfqType: 'Seller'
        })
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
        const formattedData = res?.packageData?.length > 0
          ? res.packageData.map((item: any, index: number) => {
              const type = item.packageType?.toLowerCase();
              const dims = (
                type === 'bag' ? item.bagDimensions :
                type === 'barrel' ? item.barrelDimensions :
                type === 'container' ? item.containerDimensions :
                item.boxDimensions
              ) || {};
              return {
                id: index + 1,
                dimension: {
                  length: dims.length?.toString() || '',
                  width: dims.width?.toString() || '',
                  height: dims.height?.toString() || '',
                  unit: dims.dimensionUnit || '',
                },
                weight: {
                  noOfboxes: (dims.weightPerBox ?? dims.weightPerBag ?? dims.weightPerBarrel ?? dims.weightPerContainer)?.toString() || '',
                  unit: dims.weightUnit || '',
                },
                numberOfBoxes: (dims.numberOfBoxes ?? dims.numberOfBags ?? dims.numberOfBarrels ?? dims.numberOfContainers)?.toString() || '',
              };
            })
          : res?.packageDimensions?.map((item: any, index: number) => ({
              id: index + 1,
              dimension: {
                length: item.length?.toString() || '',
                width: item.width?.toString() || '',
                height: item.height?.toString() || '',
                unit: item.measurementUnit || '',
              },
              weight: {
                noOfboxes: item.weight?.toString() || '',
                unit: item.unit || '',
              },
              numberOfBoxes: item.boxCount?.toString() || '',
            }));
        if (formattedData?.length > 0) setPackages(formattedData);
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

  const showQuoteForm = false;

  if (showSpinner || getRfqLoading) {
    return <OngoingRfqViewSkeleton />;
  }

  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="mt-3  rfq_card">
              <PageHeader
                  title={rfqDetails?.productName || matchedItem?.productName || 'Ongoing RFQ'}
                  onBack={() => router.back()}
                  leftBadges={
                    <>
                      {expiryStatus && (
                        <Badge variant={expiryStatus.isExpired ? 'expired' : 'active'}>
                          {expiryStatus.isExpired ? 'Expired' : rfqType === 'InvitedRFQ' ? 'Invited' : 'Open'}
                        </Badge>
                      )}
                      {businessAddress?.country && (
                        <Badge>
                          {businessAddress.country} {businessAddress.state}
                        </Badge>
                      )}
                    </>
                  }
                  rightBadges={
                    <div className="d-flex gap-2 align-items-center">
                      <button
                        type="button"
                        onClick={() => {
                          // TODO: Navigate to chat
                        }}
                        style={{
                          background: '#fff',
                          border: '1px solid #D7D7D7',
                          borderRadius: '8px',
                          padding: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '36px',
                          height: '36px',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#f9fafb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#fff';
                        }}
                      >
                        <Image src={messageIcon} alt="Message" width={18} height={18} />
                      </button>
                      <div style={{ position: 'relative' }} data-dropdown-container>
                        <button
                          type="button"
                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                          style={{
                            background: '#fff',
                            border: '1px solid #D7D7D7',
                            borderRadius: '8px',
                            padding: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '36px',
                            height: '36px',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#f9fafb';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#fff';
                          }}
                        >
                          <i className="bi bi-three-dots-vertical" style={{ fontSize: '18px', color: '#404040' }}></i>
                        </button>
                        {isDropdownOpen && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '100%',
                              right: 0,
                              marginTop: '8px',
                              background: '#fff',
                              border: '1px solid #D7D7D7',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                              zIndex: 1050,
                              minWidth: '160px',
                            }}
                            onMouseLeave={() => setIsDropdownOpen(false)}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                const quoteId = matchedItem?.quoteId || productInfo?.getProductByQuoteID?.data?.quoteId;
                                if (quoteId) {
                                  setQuoteId(quoteId);
                                  setOpenConfirmation(true);
                                }
                                setIsDropdownOpen(false);
                              }}
                              style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: 'none',
                                background: 'transparent',
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontSize: '14px',
                                color: '#404040',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#f9fafb';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'transparent';
                              }}
                            >
                              Cancel Quote
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  }
                />

                {/* Change Request banner */}
                {productInfo?.getProductByQuoteID?.data?.changeRequest?.length > 0 && (
                  <div className="row mb-3">
                    <div className="col-12">
                      <div className="mb-2 mt-3">
                        <ChangeRequestCard
                          buyerBusinessName={productInfo?.getProductByQuoteID?.data?.buyerData?.businessName}
                          changeRequest={productInfo?.getProductByQuoteID?.data?.changeRequest}
                          updatedAt={productInfo?.getProductByQuoteID?.data?.updatedAt}
                          onUpdateQuotation={() => {
                            router.push(`/app/open-rfq-quote-form/${id}?mode=ongoingUpdate`);
                          }}
                          onReplyOnChat={() => {
                            // TODO: Navigate to chat thread
                          }}
                          formatRelativeTime={(date) => moment(date).fromNow()}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* RFQ summary + about requirement (shared UI with open RFQ quote form) */}
                <div className="row mb-3 mt-3">
                  <div className="col-12">
                    <RFQDetailsCard
                      rfqDetails={
                        rfqDetails
                          ? {
                            id: id,
                            productName: rfqDetails.productName,
                            createdAt: rfqDetails.createdAt,
                            expectedPrice: Number(rfqDetails.quantity) * Number(rfqDetails.productUnitPrice),
                            quantity: String(rfqDetails.quantity),
                            unit: rfqDetails.unit,
                            detailRequirements: rfqDetails.additionalNotes,
                            integrityTracker: rfqDetails.integrityTracker,
                            expiryDate: rfqDetails.expiryDate,
                            buyerData: productInfo?.getProductByQuoteID?.data?.buyerData,
                          }
                          : undefined
                      }
                      attachments={
                        attachments?.map((item: any) => ({
                          name: item?.name,
                          url: item?.url,
                          type: item?.type,
                        })) || []
                      }
                      businessDetails={businessDetails}
                      businessAddress={businessAddress}
                      deliveryAddressData={productInfo?.getProductByQuoteID?.data?.deliveryAddress}
                      hideDeliveryAddress={rfqType === 'InvitedRFQ' || isLivestockProduct}
                      formatDate={formatDate}
                      preferredVendorLocation={rfqDetails?.preferredLocation}
                      preferredVendorLocationDisplay="inline"
                      preferredLocationDetails={rfqDetails?.preferredLocationDetails}
                      hideIntegrityTrackerRow={isLivestockProduct}
                      onViewProfile={() => {
                        const buyerId = productInfo?.getProductByQuoteID?.data?.buyerId ||
                          productInfo?.getProductByQuoteID?.data?.buyerData?.id;
                        if (!buyerId) {
                          console.error('Buyer ID not available');
                          return;
                        }
                        setIsProfileModalOpen(true);
                      }}
                    />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="mt-2">

                    <QuoteDetailsCard
                      quotationDate={
                        matchedItem?.createdAt
                          ? formatDate(matchedItem.createdAt, 'DD MMM YYYY h:mm A')
                          : 'N/A'
                      }
                      estimatedPreparationText={
                        matchedItem?.estimateTime?.[0]
                          ? `${matchedItem.estimateTime[0]} days`
                          : 'N/A'
                      }
                      productQuotePrice={
                        matchedItem?.productQuotePrice
                          ? `$${Number(matchedItem.productQuotePrice).toLocaleString()}`
                          : 'N/A'
                      }
                      totalEstimatedValue={
                        matchedItem?.overallPrice
                          ? `$${Number(matchedItem.overallPrice).toLocaleString()}`
                          : 'N/A'
                      }
                      quantityText={
                        matchedItem?.quantity
                          ? `${matchedItem.quantity} ${formatUnit(matchedItem.unit)}`
                          : 'N/A'
                      }
                      integrityTrackerText={
                        matchedItem?.integrityTracker === true
                          ? 'Yes'
                          : matchedItem?.integrityTracker === false
                            ? 'No'
                            : 'N/A'
                      }
                      hideIntegrityTrackerRow={isLivestockProduct}
                      expiringInText={
                        rfqDetails?.expiryDate
                          ? (() => {
                            const expiryDate = new Date(rfqDetails.expiryDate);
                            const today = new Date();
                            const diffTime = expiryDate.getTime() - today.getTime();
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                            return diffDays > 0
                              ? `${diffDays} day${diffDays === 1 ? '' : 's'}`
                              : 'Expired';
                          })()
                          : 'N/A'
                      }
                      productImageUrl={
                        // productListData?.find((p: any) => p.id === matchedItem?.productId)
                        //   ?.images?.[0]
                        matchedItem?.productImage
                      }
                      productName={matchedItem?.productName || 'N/A'}
                      productMeta={[
                        matchedItem?.quoteId ? `#${matchedItem.quoteId}` : null,
                        matchedItem?.categoryName,
                        matchedItem?.subCategoryName,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                      ratingValue={
                        matchedItem?.averageRating ??
                        (productListData?.find((p: any) => p.id === matchedItem?.productId)
                          ?.rating || productListData?.find((p: any) => p.id === matchedItem?.productId)?.averageRating)
                      }
                    />

                    {/* Transport Details Card – shared UI */}
                    {(isLivestockProduct ||
                      matchedItem?.packageData?.length > 0 ||
                      matchedItem?.pickUpAddress ||
                      matchedItem?.trackerData) && (
                        <TransportDetailsCard
                          packages={matchedItem?.packageData || []}
                          trackerData={matchedItem?.trackerData}
                          pickupAddressTitle="Pick up address"
                          pickupAddress={
                            matchedItem?.pickUpAddress
                              ? (() => {
                                  const src = matchedItem.pickUpAddress;
                                  return {
                                    ...src,
                                    zipCode: src?.zipCode || src?.pincode || '',
                                    phoneNumber: src?.phoneNumber || src?.phone || '',
                                    contactName: src?.contactName || src?.contactPerson || '',
                                    firmName: src?.firmName || '',
                                    addressLableName: src?.addressLableName || '',
                                    email: src?.email || '',
                                  };
                                })()
                              : undefined
                          }
                          integrityTracker={matchedItem?.integrityTracker}
                          isLivestockProduct={isLivestockProduct}
                          livestockDetails={isLivestockProduct ? livestockDetails : undefined}
                          hideDeliveryAddress={true}
                          poType="Seller"
                          seller={{
                            businessName: rfqDetails?.sellerName,
                            phone: rfqDetails?.phone,
                          }
                          }
                        />
                      )}

                    {/* Additional Notes – shared UI, read-only */}
                    <AdditionalNotesSummaryCard
                      notes={
                        rfqDetails?.detailRequirements ||
                        rfqDetails?.additionalNotes ||
                        'N/A'
                      }
                      furtherNegotiationText={
                        rfqDetails?.furtherNegotiationPossible === true
                          ? 'Yes'
                          : rfqDetails?.furtherNegotiationPossible === false
                            ? 'No'
                            : 'N/A'
                      }
                    />

                    {/* Buyer customization / notes section is now handled inside RFQDetails header card */}

                    {/* attachments are displayed via RFQDetails */}

                    {/* detail Requirements - already shown in RFQDetails card */}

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
                    {showQuoteForm && (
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
                            {/* Transport Details card – matches open RFQ style */}
                            {isLivestockProduct ? (
                              <TransportDetailsCard
                                packages={[]}
                                trackerData={null}
                                pickupAddress={{
                                  addressLine1: formData?.addressLine1,
                                  addressLine2: formData?.addressLine2,
                                  city: formData?.city,
                                  state: formData?.state,
                                  country: formData?.country,
                                  zipCode: formData?.zipCode,
                                }}
                                integrityTracker={false}
                                isLivestockProduct
                                livestockDetails={livestockDetails}
                                seller={{
                                  businessName: rfqDetails?.sellerName,
                                  phone: rfqDetails?.phone,
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  border: '1px solid #eceff3',
                                  borderRadius: '18px',
                                  background: '#ffffff',
                                  boxShadow: '0 4px 16px rgb(15 23 42 / 4%)',
                                  padding: '20px 24px',
                                  fontFamily: "'DM Sans', sans-serif",
                                  marginTop: '16px',
                                }}
                              >
                              <h3
                                style={{
                                  margin: 0,
                                  marginBottom: '16px',
                                  fontSize: '16px',
                                  fontWeight: 700,
                                  color: '#111827',
                                }}
                              >
                                Transport Details
                              </h3>

                              <div className="row">
                                {/* Package Details (left) */}
                                <div className="col-12 col-md-6">
                                  <h5 className="mb-3">Package dimension/weight</h5>

                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <p className="mb-1" style={{ fontSize: '13px', color: '#6b7280' }}>
                                        Length
                                      </p>
                                      <p style={{ fontSize: '13px', color: '#111827' }}>
                                        {packages?.[0]?.dimension.length
                                          ? `${packages[0].dimension.length} ${packages[0].dimension.unit || ''}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <p className="mb-1" style={{ fontSize: '13px', color: '#6b7280' }}>
                                        Width
                                      </p>
                                      <p style={{ fontSize: '13px', color: '#111827' }}>
                                        {packages?.[0]?.dimension.width
                                          ? `${packages[0].dimension.width} ${packages[0].dimension.unit || ''}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <p className="mb-1" style={{ fontSize: '13px', color: '#6b7280' }}>
                                        Height
                                      </p>
                                      <p style={{ fontSize: '13px', color: '#111827' }}>
                                        {packages?.[0]?.dimension.height
                                          ? `${packages[0].dimension.height} ${packages[0].dimension.unit || ''}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <p className="mb-1" style={{ fontSize: '13px', color: '#6b7280' }}>
                                        Weight (Per Box)
                                      </p>
                                      <p style={{ fontSize: '13px', color: '#111827' }}>
                                        {packages?.[0]?.weight.noOfboxes
                                          ? `${packages[0].weight.noOfboxes} ${packages[0].weight.unit || ''}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <p className="mb-1" style={{ fontSize: '13px', color: '#6b7280' }}>
                                        No. of Boxes
                                      </p>
                                      <p style={{ fontSize: '13px', color: '#111827' }}>
                                        {packages?.[0]?.numberOfBoxes || 'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* Tracker summary (bottom, full width) */}
                                <div className="col-12 mt-3">
                                  <h5 className="mb-3">Tracker Details</h5>
                                  <div className="row">
                                    <div className="col-12 col-md-4 mb-2 d-flex justify-content-between">
                                      <span style={{ fontSize: '13px', color: '#6b7280' }}>
                                        Trackers Required Per box
                                      </span>
                                      <span style={{ fontSize: '13px', color: '#111827' }}>
                                        {formData?.TrackerPerPallet || 'N/A'}
                                      </span>
                                    </div>
                                    <div className="col-12 col-md-4 mb-2 d-flex justify-content-between">
                                      <span style={{ fontSize: '13px', color: '#6b7280' }}>
                                        No. of Pallets
                                      </span>
                                      <span style={{ fontSize: '13px', color: '#111827' }}>
                                        {formData?.noOfPallets || 'N/A'}
                                      </span>
                                    </div>
                                    <div className="col-12 col-md-4 mb-2 d-flex justify-content-between">
                                      <span style={{ fontSize: '13px', color: '#6b7280' }}>
                                        Total Cost
                                      </span>
                                      <span style={{ fontSize: '13px', color: '#111827' }}>
                                        {formData?.trackerCost
                                          ? `$${Number(formData.trackerCost).toFixed(2)}`
                                          : '$0.00'}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Pickup Address (right) */}
                                <div className="col-12 col-md-6">
                                  <h5 className="mb-3">Pickup Address</h5>
                                  <p style={{ fontSize: '13px', color: '#111827', whiteSpace: 'pre-line' }}>
                                    {[
                                      formData?.addressLine1,
                                      formData?.addressLine2,
                                      formData?.city,
                                      formData?.state,
                                      formData?.country,
                                      formData?.zipCode,
                                    ]
                                      .filter(Boolean)
                                      .join(', ') || 'N/A'}
                                  </p>
                                </div>
                              </div>

                              {/* Edit form for transport (shown when updating) */}
                              {isUpdating && (
                                <>
                                  <hr />
                                  <h5 className="mb-2 mt-3">Edit Pickup Address</h5>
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
                                </>
                              )}
                              </div>
                            )}

                            {!isLivestockProduct && (
                              <div className="row">
                              <div className="col-12 mt-3">
                                <div className="row mb-2">
                                  <div>
                                    <h5 className="mt-5">
                                      Package dimension/weight
                                      <span className="text-danger">*</span>
                                      <Tooltip>
                                        <RecommendedDimensions />
                                      </Tooltip>
                                    </h5>

                                    {packages?.map((packageItem, index) => (
                                      <div
                                        key={index}
                                        className="row align-items-center mb-3 dimensions_section position-relative"
                                      >
                                        {/* Dimension Section */}
                                        <div className="col-md-6 mb-3 mb-md-0">
                                          <label htmlFor="dimension" className="py-2">
                                            Dimension (L x W x H Per Box)
                                          </label>

                                          <div className="d-flex flex-column flex-md-row">
                                            {/* Length */}
                                            <div className="d-flex align-items-center input-group me-md-1 mb-2 mb-md-0">
                                              <label htmlFor="length" className="me-2">Length</label>
                                              <input
                                                type="text"
                                                id="length"
                                                className="form-control"
                                                placeholder="Length"
                                                value={packageItem.dimension.length}
                                                onChange={(e) => handleDimensionChange(index, "length", e.target.value)}
                                                disabled={!isUpdating}
                                                onWheel={(e) => e.currentTarget.blur()}
                                              />
                                            </div>

                                            {/* Width */}
                                            <div className="d-flex align-items-center input-group me-md-1 mb-2 mb-md-0">
                                              <label htmlFor="width" className="me-2">Width</label>
                                              <input
                                                type="text"
                                                id="width"
                                                className="form-control"
                                                placeholder="Width"
                                                value={packageItem.dimension.width}
                                                onChange={(e) => handleDimensionChange(index, "width", e.target.value)}
                                                disabled={!isUpdating}
                                                onWheel={(e) => e.currentTarget.blur()}
                                              />
                                            </div>

                                            {/* Height */}
                                            <div className="d-flex align-items-center input-group me-md-1 mb-2 mb-md-0">
                                              <label htmlFor="height" className="me-2">Height</label>
                                              <input
                                                type="text"
                                                id="height"
                                                className="form-control"
                                                placeholder="Height"
                                                value={packageItem.dimension.height}
                                                onChange={(e) => handleDimensionChange(index, "height", e.target.value)}
                                                disabled={!isUpdating}
                                                onWheel={(e) => e.currentTarget.blur()}
                                              />
                                            </div>

                                            {/* Unit */}
                                            <select
                                              className="input-group-text dropdown_small_screen"
                                              id="lengthUnit"
                                              onChange={(e) => handleDimensionChange(index, "unit", e.target.value)}
                                              value={packageItem.dimension.unit}
                                              disabled={!isUpdating}
                                            >
                                              <option value="">Select</option>
                                              <option value="cm">CM</option>
                                              <option value="in">IN</option>
                                            </select>
                                          </div>
                                        </div>

                                        {/* Weight + Boxes */}
                                        <div className="col-md-5 d-flex flex-column flex-md-row">
                                          {/* Weight */}
                                          <div className="d-flex flex-column justify-content-between text-start me-md-2 mb-3 mb-md-0">
                                            <label htmlFor="weight-div" className="py-2">Weight (Per Box)</label>
                                            <div id="weight-div" className="d-flex flex-column flex-sm-row">
                                              <input
                                                type="text"
                                                id="weight"
                                                className="form-control me-sm-2 mb-2 mb-sm-0"
                                                value={packageItem.weight.noOfboxes}
                                                onChange={(e) => handleWeightChange(index, "noOfboxes", e.target.value)}
                                                disabled={!isUpdating}
                                                onWheel={(e) => e.currentTarget.blur()}
                                              />
                                              <select
                                                className="input-group-text dropdown_small_screen"
                                                id="weightUnit"
                                                onChange={(e) => handleWeightChange(index, "unit", e.target.value)}
                                                value={packageItem?.weight?.unit}
                                                disabled={!isUpdating}
                                              >
                                                <option value="">Select</option>
                                                <option value="kg">KG</option>
                                                <option value="lbs">LBS</option>
                                              </select>
                                            </div>
                                          </div>

                                          {/* Boxes */}
                                          <div className="d-flex flex-column">
                                            <label htmlFor="boxes" className="py-2">No. of Boxes</label>
                                            <input
                                              type="number"
                                              id="boxes"
                                              className="form-control"
                                              value={packageItem.numberOfBoxes}
                                              onChange={(e) => handleNumberOfBoxesChange(index, e.target.value)}
                                              disabled={!isUpdating}
                                              onWheel={(e) => e.currentTarget.blur()}
                                            />
                                          </div>
                                        </div>

                                        {/* Delete icon - mobile */}
                                        <div className="col-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end mt-1  mt-md-0">
                                          <img
                                            src={trash.src}
                                            onClick={isUpdating ? () => removePackage(index) : () => { }}
                                            className={isUpdating ? "cursor-pointer " : "cursor_default"}
                                          />
                                        </div>

                                        {/* Delete icon - desktop */}
                                        <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                          <img
                                            src={trash.src}
                                            alt="del icon"
                                            onClick={isUpdating ? () => removePackage(index) : () => { }}
                                            className={isUpdating ? "d-block" : "d-none"}
                                          />
                                        </div>
                                      </div>
                                    ))}

                                    {/* Add package */}
                                    <div
                                      className={`col-12 col-md-3 d-flex my-4 tit-11 package_container ${!isUpdating ? "d-none" : "d-block"
                                        }`}
                                      onClick={isUpdating ? () => addPackage() : () => { }}
                                    >
                                      <i className="bi bi-plus mx-2 add_package_icon"></i>
                                      <p className="mb-0 mt-1">Add another package</p>
                                    </div>

                                    {error && <p className="text-danger">{error}</p>}
                                  </div>
                                </div>
                              </div>
                              </div>
                            )}


                            {/* Tracker Requirements */}
                            {!isLivestockProduct && (
                              <div className="d-flex flex-column">
                              <div>
                                <h5 className="mt-5">Tracker Requirement</h5>
                              </div>

                              <div className="row g-2">
                                {/* No of Pallets */}
                                <div className="col-12 col-md-auto d-flex align-items-center overflow_break_word">
                                  <label htmlFor="noOfPallets" className="me-1">
                                    No of Pallets
                                  </label>
                                  <input
                                    type="number"
                                    id="noOfPallets"
                                    className="form-control rounded-2 mw_120px"
                                    min={1}
                                    step={1}
                                    value={formData?.noOfPallets}
                                    onKeyDown={(event) => {
                                      if (event.key === '.' || event.key === '-') {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) =>
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        noOfPallets: e.target.value,
                                      }))
                                    }
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
                                  />
                                </div>

                                {/* Boxes/Pallet */}
                                <div className="col-12 col-md-auto d-flex align-items-center overflow_break_word">
                                  <label htmlFor="BoxesPerPallet" className="me-1">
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
                                      if (event.key === '.' || event.key === '-') {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) =>
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        BoxesPerPallet: e.target.value,
                                      }))
                                    }
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
                                  />
                                </div>

                                {/* Tracker/Pallet */}
                                <div className="col-12 col-md-auto d-flex align-items-center overflow_break_word">
                                  <label htmlFor="TrackerPerPallet" className="me-1">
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
                                      if (event.key === '.' || event.key === '-') {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) =>
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        TrackerPerPallet: e.target.value,
                                      }))
                                    }
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
                                  />
                                </div>

                                {/* Trackers Required */}
                                <div className="col-12 col-md-auto d-flex align-items-center overflow_break_word">
                                  <label htmlFor="TrackersRequired" className="me-1">
                                    Trackers Required
                                  </label>
                                  <input
                                    type="number"
                                    id="TrackersRequired"
                                    className="form-control rounded-2 mw_120px"
                                    min={1}
                                    step={1}
                                    value={formData?.TrackersRequired}
                                    onKeyDown={(event) => {
                                      if (event.key === '.' || event.key === '-') {
                                        event.preventDefault();
                                      }
                                    }}
                                    onChange={(e) =>
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        TrackersRequired: e.target.value,
                                      }))
                                    }
                                    onWheel={(e) => e.currentTarget.blur()}
                                    disabled={!isUpdating}
                                  />
                                </div>

                                {/* Total Cost */}
                                <div className="col-12 col-md-auto d-flex align-items-center">
                                  <div>
                                    Total Cost $ ={" "}
                                    {formData?.trackerCost
                                      ? parseFloat(formData?.trackerCost).toFixed(2)
                                      : "0.00"}
                                  </div>
                                </div>
                              </div>

                              {trackerDetailsError && (
                                <p className="text-danger">{trackerDetailsError}</p>
                              )}
                              </div>
                            )}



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
                    )}
                    {open && (
                      <Filters
                        onClose={() => setOpen(false)}
                        content={rfqDetails?.additionalNotes}
                        isParse
                      />
                    )}
                    {openconfirmation && (
                      <ConfirmationModal
                        title="Cancel Quote"
                        subtitle="Are you sure you want to cancel this quote? This action cannot be undone."
                        btnName1="Yes, Cancel"
                        btnName2="No, Keep Quote"
                        onClose={() => setOpenConfirmation(false)}
                        successHandler={() => {
                          setOpenCancel(true);
                        }}
                      />
                    )}
                    {openCancel && (
                      <CancelQuoteModal
                        quoteId={QuoteId || rfqDetails?.quoteId}
                        type="detail"
                        onClose={() => {
                          setOpenCancel(false);
                          setOpenConfirmation(false);
                        }}
                      />
                    )}
                  </div>
                </div>

            </div>
          </div>
        </div>
      </div>

      {/* Buyer Profile Modal */}
      {(productInfo?.getProductByQuoteID?.data?.buyerId || productInfo?.getProductByQuoteID?.data?.buyerData?.id) && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          buyerId={productInfo?.getProductByQuoteID?.data?.buyerId || productInfo?.getProductByQuoteID?.data?.buyerData?.id}
          userType="buyer"
        />
      )}
    </section>
  );
}

export default OngoingRfqSumbitQuote;
