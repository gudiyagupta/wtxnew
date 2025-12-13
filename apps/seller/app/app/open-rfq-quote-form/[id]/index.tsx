'use client';
// third party
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';
import { useQuery, useLazyQuery } from '@apollo/client';
import Select from 'react-select';
// custom
import backButton from '../../../../assets/Chevron-left.png';
import trash from '../../../../assets/trash.png';
import openRfqFormValidation from '../../../../validations/openRfqFormValidation';
import {
  attachmentProps,
  businessAddressProps,
  businessProps,
  Dimension,
  Package,
  Product,
  RfqProps,
  Weight,
} from '../interfaces';
import useOpenRfqQuote from '../useOpenRfqQuote';
import RFQDetails from '../RFQDetails';
import AddressComponent from '../AddressComponent';
import { PACKAGE_DETAILS_REQUIRED } from 'apps/seller/constants/error_constants';
import { trackMixpanelEvent } from 'apps/seller/utils';
import Filters from '../../../../components/modal/view-full-screen';
import { TRACK_OPEN_RFQ_QUOTE_SUBMIT } from 'apps/seller/constants';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { RecommendedDimensions, ContentCard, AddressCard } from 'apps/seller/components';
// api
import { GET_SELLER_RFQ_DETAIL, GET_ONGOING_ACCEPRED_QUOTE_DETAIL } from 'apps/seller/graphql/queries/rfq';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import Cookies from 'js-cookie';
import { AddSellerQuoteRecommendation } from 'apps/seller/utils/axiosClient';
import { CHECK_PRODUCT_STOCK } from 'apps/seller/graphql/queries';
import StockWarningModal from '../../../../components/modal/StockWarningModal';
import moment from 'moment';
import { Edit3, MessageCircle } from 'lucide-react';

const RfqOpenSendQuote = (props: any) => {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const isOngoingUpdate = mode === 'ongoingUpdate';
  const {
    currentSeller,
    setcurrentSeller,
    sendForm,
    updateOngoingQuote,
    productListData,
    productId,
    setProductId,
    productDetailData,
    productDetailDataLoading,
    categoryData,
    subCategoryData,
    _farmData,
    getTotalCost,
    bankListData,
    sendFormLoading
  } = useOpenRfqQuote();

  const [productList, setProductList] = useState<Product[]>();
  const [rfqDetails, setRfqDetails] = useState<RfqProps>();
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [attachments, setAttachments] = useState<attachmentProps[]>();
  const [showBankConfirmation, setShoBankConfimation] = useState(false);

  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);

  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [packageError, setPackageError] = useState<boolean>(false);
  const [trackerDetailsError, setTrackerDetailsError] = useState('');
  const [hsnCode, setHsnCode] = useState('');
  const [hasShownPopup, setHasShownPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);
  const [bankList, setBankList] = useState([]);
  
  // Stock verification state
  const [showStockWarning, setShowStockWarning] = useState(false);
  const [stockWarningMessage, setStockWarningMessage] = useState('');
  const [pendingQuoteData, setPendingQuoteData] = useState<any>(null);
  
  // Address management state
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [showProductMenu, setShowProductMenu] = useState(false);
  const [supportingDocs, setSupportingDocs] = useState<any[]>([]);
  const [newAddressData, setNewAddressData] = useState({
    addressLine1: '',
    addressLine2: '',
    country: '',
    city: '',
    state: '',
    zipCode: '',
    companyName: '',
    contactName: '',
    phone: '',
    email: '',
  });
  
  // open rfq list
  const { data: openRfqData, loading: openrfqloading } = useQuery(
    GET_SELLER_RFQ_DETAIL,
    {
      variables: { rfqId: id, rfqType: 'Open' },
      skip: isOngoingUpdate, // Skip if in ongoing mode
    }
  );

  // Ongoing quote data - fetch when mode is ongoingUpdate
  const { data: ongoingQuoteData, loading: ongoingQuoteLoading } = useQuery(
    GET_ONGOING_ACCEPRED_QUOTE_DETAIL,
    {
      variables: {
        rfqId: id,
        status: 'OPEN',
      },
      skip: !isOngoingUpdate || !id,
      fetchPolicy: 'network-only',
    }
  );

  // Stock verification query
  const [checkProductStock] = useLazyQuery(CHECK_PRODUCT_STOCK);
  const matchedItem = isOngoingUpdate 
    ? ongoingQuoteData?.getProductByQuoteID?.data 
    : openRfqData?.getRFQDetails?.data?.rfqData;

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  useEffect(() => {
    if (matchedItem) {
      fetchDetails(matchedItem);
    }
  }, [matchedItem]);

  // Close product menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showProductMenu) {
        const target = event.target as HTMLElement;
        if (!target.closest('[data-product-menu]')) {
          setShowProductMenu(false);
        }
      }
    };

    if (showProductMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProductMenu]);

  const fetchDetails = (matchedItem: any) => {
    setShowSpinner(true);
    try {
      setRfqDetails(matchedItem);
      setAttachments(matchedItem?.attachments);
      setBusinessDetails(matchedItem?.buyerData);
      setBusinessAddress(matchedItem?.buyerData?.address[0]);
      
      // If in ongoing update mode, populate form with existing quote data
      if (isOngoingUpdate && matchedItem) {
        setFormData((prev) => ({
          ...prev,
          category: matchedItem?.categoryId || '',
          subCategory: matchedItem?.subCategoryId || '',
          product: matchedItem?.productId || '',
          productQuotePrice: matchedItem?.productQuotePrice?.toString() || '',
          estimatedPreparationTime: matchedItem?.estimateTime?.[0]?.toString() || '',
          hsnCode: matchedItem?.HSNCode || '',
          estimatedInvoiceAmount: matchedItem?.overallPrice?.toString() || '',
          addressLine1: matchedItem?.pickUpAddress?.addressLine1 || '',
          addressLine2: matchedItem?.pickUpAddress?.addressLine2 || '',
          country: matchedItem?.pickUpAddress?.country || '',
          city: matchedItem?.pickUpAddress?.city || '',
          state: matchedItem?.pickUpAddress?.state || '',
          zipCode: matchedItem?.pickUpAddress?.zipCode || '',
          additionalNotes: matchedItem?.additionalNotes || '',
          furtherNegotiationPossible: matchedItem?.furtherNegotiationPossible ? 'Yes' : 'No',
          noOfPallets: matchedItem?.trackerData?.pallets || '',
          BoxesPerPallet: matchedItem?.trackerData?.boxesPerPallet || '',
          TrackerPerPallet: matchedItem?.trackerData?.trackerPerPallet || '',
          TrackersRequired: matchedItem?.trackerData?.trackerRequired || '',
          trackerCost: matchedItem?.trackerData?.trackerCost || '',
        }));

        // Set selected IDs for dropdowns
        setSelectedCategoryId(matchedItem?.categoryId || '');
        setSelectedSubCategoryId(matchedItem?.subCategoryId || '');
        setProductId(matchedItem?.productId || '');

        // Set packages if available
        if (matchedItem?.packageDimensions?.length > 0) {
          const formattedPackages = matchedItem.packageDimensions.map((pkg: any, index: number) => ({
            id: index + 1,
            dimension: {
              length: pkg.length?.toString() || '',
              width: pkg.width?.toString() || '',
              height: pkg.height?.toString() || '',
              unit: pkg.measurementUnit || '',
            },
            weight: {
              noOfboxes: pkg.boxCount?.toString() || '',
              unit: pkg.unit || '',
            },
            numberOfBoxes: pkg.weight?.toString() || '',
          }));
          setPackages(formattedPackages);
        }

        // Set pickup address for address selector
        if (matchedItem?.pickUpAddress) {
          const pickupAddress = {
            id: 'ongoing-pickup-address',
            companyName: matchedItem.pickUpAddress.companyName || matchedItem.pickUpAddress.firmName || matchedItem?.buyerData?.businessName || '',
            addressLine1: matchedItem.pickUpAddress.addressLine1 || '',
            addressLine2: matchedItem.pickUpAddress.addressLine2 || '',
            city: matchedItem.pickUpAddress.city || '',
            state: matchedItem.pickUpAddress.state || '',
            country: matchedItem.pickUpAddress.country || '',
            zipCode: matchedItem.pickUpAddress.zipCode || '',
            contactName: matchedItem.pickUpAddress.contactPerson || matchedItem.pickUpAddress.contactName || matchedItem?.buyerData?.fullName || '',
            phone: matchedItem.pickUpAddress.phoneNumber || matchedItem.pickUpAddress.phone || matchedItem?.buyerData?.phone || '',
            email: matchedItem.pickUpAddress.email || matchedItem?.buyerData?.registeredEmail || '',
          };
          setAddresses([pickupAddress]);
          setSelectedAddressId(pickupAddress.id);
        }
      }
      
      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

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
    trackerCost: '',
  });

  // UI-only: basis for tracker requirement (Per Box / Per Pallet)
  const [requiredTrackersOn, setRequiredTrackersOn] = useState<'per_box' | 'per_pallet'>('per_box');

  // Supporting documents handlers (UI only)
  const handleAddSupportingDocs = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e: any) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;

      setSupportingDocs((prev: any[]) => [
        ...prev,
        ...files.map((file: any) => ({
          id: `${Date.now()}-${file.name}-${Math.random().toString(36).slice(2)}`,
          file,
        })),
      ]);
    };
    input.click();
  };

  const handleRemoveSupportingDoc = (id: string) => {
    setSupportingDocs((prev: any[]) => prev.filter((doc) => doc.id !== id));
  };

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
    setFormData((prev) => ({
      ...prev,
      furtherNegotiationPossible: e.target.value,
    }));
  };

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

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
    fetchData();
  }, []);

  const getCities = async (e: string, country: string) => {
    const raw = {
      country: country,
      state: e,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    await fetch(
      'https://countriesnow.space/api/v0.1/countries/state/cities',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCities(result?.data);
      })
      .catch((error) => console.log('error', error));
  };

  useEffect(() => {
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('addressLine1') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        let address: any = place.address_components;
        let newAdd: any = [];
        let newAdd1: any = [];
        let temp: any;
        const requestOptions = {
          method: 'GET',
          redirect: 'follow' as RequestRedirect,
        };

        try {
          const response = await fetch(
            'https://countriesnow.space/api/v0.1/countries/states',
            requestOptions
          );
          const result = await response.json();
          temp = result?.data;
          setCountriesAndStates(result?.data);
        } catch (error) {
          console.log('error', error);
        }
        for (const item of place.address_components) {
          switch (item.types[0]) {
            case 'floor': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'neighborhood': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'premise': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'room': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'route': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'street_number': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'subpremise': {
              newAdd.push(item?.long_name);
              break;
            }

            case 'intersection': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'landmark': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_1': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_2': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_3': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_4': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_5': {
              newAdd1.push(item?.long_name);
              break;
            }

            case 'country': {
              country = item?.long_name;
              setFormData((prev) => ({
                ...prev,
                addressLine1:
                  newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
                addressLine2: newAdd1.join(' '),
                country: item.long_name,
              }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setFormData((prev) => ({
                ...prev,
                state: item.long_name,
              }));
              break;
            }
            case 'locality': {
              setFormData((prev) => ({
                ...prev,
                city: item.long_name,
              }));
              break;
            }
            case 'postal_code': {
              setFormData((prev) => ({
                ...prev,
                zipCode: item.long_name,
              }));
              break;
            }
            default:
              break;
          }
        }
        let selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );

        setStates(selectedCountryData?.states || []);
        getCities(state, country);
      });
    }, 1000);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);

  const handleCountryChange = (e: string) => {
    const selectedCountry = e;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

  const fetchData = async () => {
    const requestOptions = {
      method: 'GET',
      redirect: 'follow' as RequestRedirect,
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/states',
        requestOptions
      );
      const result = await response.json();
      setCountriesAndStates(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    if (productListData) {
      const tempList = productListData?.map((item: any) => ({
        id: item?.id,
        label: item?.productName,
        value: item?.productName,
      }));
      setProductList(tempList);
    }
  }, [productListData]);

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
console.log("formdata",formData)
  // function to handle submit open RFQ send quote form
  const onSubmit = async (values: any) => {
    setTrackerDetailsError('');
    setPackageError(false);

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
        setPackageError(true);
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

    // Prepare quote data for stock verification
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
      productId: productId,
      categoryId: selectedCategoryId,
      subCategoryId: selectedSubCategoryId,
      productQuotePrice: parseFloat(values.productQuotePrice),
      estimateTime: [parseInt(values.estimatedPreparationTime)],
      HSNCode: values.hsnCode,
      overallPrice: parseFloat(values.estimatedInvoiceAmount),
      pickUpAddress: {
        zipCode: values.zipCode,
        state: values.state,
        country: values.country,
        city: values.city,
        addressLine2: values.addressLine2,
        addressLine1: values.addressLine1,
      },
      additionalNotes: values.additionalNotes,
      furtherNegotiationPossible:
        values.furtherNegotiationPossible === 'Yes' ? true : false,
      packageDimensions: newPackageDimensions,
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

    // Prepare quote data
    const quoteData = {
      rfqId: id,
      input: input,
      sellerId: currentSeller,
    };

    // Store for potential use in warning modal
    setPendingQuoteData(quoteData);

    // Check stock before submitting quote
    setLoading(true);
    const stockCheckToastId = toast.loading('Checking stock...');
    
    try {
      const stockCheckResult = await checkProductStock({
        variables: {
          productId: productId,
          newQuoteQuantity: parseFloat(rfqDetails?.quantity || '0'), // Send the quantity from RFQ details
        },
      });

      toast.dismiss(stockCheckToastId);
      setLoading(false);

      // Check if stock check failed
      if (stockCheckResult.data?.checkProductStock?.success === false) {
        toast.error(stockCheckResult.data?.checkProductStock?.message);
        return;
      }

      // Check if there's a warning (success is true but warning is true)
      if (stockCheckResult.data?.checkProductStock?.warning === true) {
        setStockWarningMessage(stockCheckResult.data?.checkProductStock?.message);
        setShowStockWarning(true);
        return;
      }

      // If stock check passes, proceed with quote submission
      await submitQuote(quoteData);
    } catch (error: any) {
      toast.dismiss(stockCheckToastId);
      setLoading(false);
      toast.error('Error checking stock: ' + error.message);
      return;
    }
  };

  // Function to actually submit the quote
  const submitQuote = async (quoteData?: any) => {
    const dataToSubmit = quoteData || pendingQuoteData;
    if (!dataToSubmit) return;

    setLoading(true);
    const toastId = toast.loading('Loading...');
    try {
      let responseData: any;

      if (isOngoingUpdate) {
        // Update existing ongoing RFQ quote
        const { data } = await updateOngoingQuote({
          variables: {
            rfqId: id,
            sellerId: currentSeller,
            input: dataToSubmit.input,
          },
        });
        responseData = data?.insertOngoingDiscussionRFQDetailsById;

        if (responseData?.success === false) {
          toast.dismiss(toastId);
          toast.error(responseData?.message || 'Failed to update quote');
        } else {
          toast.dismiss(toastId);
          toast.success(responseData?.message || 'Quote updated successfully');
          AddSellerQuoteRecommendation({
            rfqId: id,
            quoteId: data?.insertOngoingDiscussionRFQDetailsById?.quoteId,
            rfqType: 'Seller',
          });

        }
      } else {
        // api calling - send open RFQ quote
        const { data } = await sendForm({
          variables: dataToSubmit,
        });

        // track mixpanel event
        trackMixpanelEvent(TRACK_OPEN_RFQ_QUOTE_SUBMIT, {
          success: data?.insertOpenRFQQuote?.success,
        });

        if (data?.insertOpenRFQQuote?.success === false) {
          toast.dismiss(toastId);
          if (!data?.insertOpenRFQQuote?.isBankAdded) {
            setShoBankConfimation(true);
          } else {
            toast.error(data?.insertOpenRFQQuote?.message);
          }
        } else {
          toast.dismiss(toastId);
          toast.success(data?.insertOpenRFQQuote?.message);
          AddSellerQuoteRecommendation({
            rfqId: id,
            quoteId: data?.insertOpenRFQQuote?.quoteId,
            rfqType: 'Seller',
          });
        }
      }
      setLoading(false);
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err?.message || 'Something went wrong!');
      setLoading(false);
    }
  };

  // Handler for stock warning modal cancel
  const handleStockWarningCancel = () => {
    setShowStockWarning(false);
    setStockWarningMessage('');
    setPendingQuoteData(null);
  };

  // Handler for stock warning modal proceed
  const handleStockWarningProceed = async () => {
    setShowStockWarning(false);
    await submitQuote();
  };

  useEffect(() => {
    if (productDetailData?.getProductDetailsById?.data) {
      fetchProductInfo();
    }
  }, [productDetailData?.getProductDetailsById?.data]);

  const fetchProductInfo = () => {
    setShowSpinner(true);
    try {
      const res = productDetailData?.getProductDetailsById?.data;
      if (res) {
        // check farmData & call api for state cities
        const matchedFarm = _farmData?.getFarmDetails?.data.find(
          (item: any) => item.id === res?.farmId
        );

        if (matchedFarm?.location?.country) {
          // get states
          handleCountryChange(matchedFarm?.location?.country);
          // get cities
          if (matchedFarm?.location?.state) {
            getCities(
              matchedFarm?.location?.state,
              matchedFarm?.location?.country
            );
          }
        }

        setSelectedProduct(res?.id);
        setHsnCode(res?.attributes?.hsnCode);

        setFormData((prev) => ({
          ...prev,
          product: res?.id,
          addressLine1: matchedFarm?.location?.addressLine1,
          addressLine2: matchedFarm?.location?.addressLine2,
          country: matchedFarm?.location?.country,
          city: matchedFarm?.location?.city,
          state: matchedFarm?.location?.state,
          zipCode: matchedFarm?.location?.zipCode,
          hsnCode: res?.attributes?.hsnCode,
        }));

        // Initialize default address from farm
        if (matchedFarm?.location) {
          const defaultAddress = {
            id: 'default-' + matchedFarm.id,
            companyName: matchedFarm?.farmName || businessDetails?.businessName || '',
            addressLine1: matchedFarm?.location?.addressLine1 || '',
            addressLine2: matchedFarm?.location?.addressLine2 || '',
            city: matchedFarm?.location?.city || '',
            state: matchedFarm?.location?.state || '',
            country: matchedFarm?.location?.country || '',
            zipCode: matchedFarm?.location?.zipCode || '',
            contactName: businessDetails?.name || businessDetails?.fullName || '',
            phone: businessDetails?.phone || '',
            email: (businessDetails as any)?.email || '',
          };
          setAddresses([defaultAddress]);
          setSelectedAddressId(defaultAddress.id);
        }
      }

      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  // update category & subcategory once product details found
  useEffect(() => {
    if (productDetailData?.getProductDetailsById?.data) {
      const productResponse = productDetailData?.getProductDetailsById?.data;

      // update formdata
      setFormData((prev) => ({
        ...prev,
        category: productResponse?.productCategoryId,
        subCategory: productResponse?.productSubCategoryId,
      }));

      // update Category States
      if (categoryData) {
        const matchedCategory = categoryData?.listProductCategories?.data.find(
          (item: any) => item.id === productResponse?.productCategoryId
        );

        setSelectedCategory(matchedCategory?.name);
        setSelectedCategoryId(matchedCategory?.id);
      }

      // update Sub-Category States
      if (subCategoryData) {
        const matchedSubCategory =
          subCategoryData?.listProductSubCategories?.data.find(
            (item: any) => item.id === productResponse?.productSubCategoryId
          );

        setSelectedSubCategory(matchedSubCategory?.name);
        setSelectedSubCategoryId(matchedSubCategory?.id);
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        category: '',
        subCategory: '',
      }));
    }
  }, [
    subCategoryData,
    categoryData,
    productDetailData?.getProductDetailsById?.data,
  ]);

  // api call - get total cost based on tracker inputs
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

  // update value of trackers required based on pallets and trackers per pallet
  useEffect(() => {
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
  }, [formData?.noOfPallets, formData?.TrackerPerPallet]);

  return (
    <section className="mt-12">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="mt-3 rfq_card">
              <div className="card_header">
                <Spinner show={showSpinner || openrfqloading || ongoingQuoteLoading}>
                  <div className="profile_header">
                    <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle" style={{ marginRight: '8px' }}>
                        {isOngoingUpdate ? 'Update Quote' : 'Open RFQ'}
                      </h5>
                      
                      {/* Status Badge */}
                      {expiryStatus && (
                        <>
                          <span
                            style={{
                              background: expiryStatus.isExpired ? '#fee2e2' : '#dcfce7',
                              color: expiryStatus.isExpired ? '#991b1b' : '#166534',
                              padding: '4px 12px',
                              borderRadius: '16px',
                              fontSize: '12px',
                              fontWeight: 500,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {expiryStatus.isExpired ? 'Expired' : 'Active'}
                          </span>
                          
                          {/* Days Left Badge */}
                          {!expiryStatus.isExpired && expiryStatus.daysLeft > 0 && (
                            <span
                              style={{
                                background: '#fff',
                                color: '#374151',
                                padding: '4px 12px',
                                borderRadius: '16px',
                                fontSize: '12px',
                                fontWeight: 500,
                                border: '1px solid #e5e7eb',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {expiryStatus.daysLeft === 1 
                                ? '1 More Day' 
                                : `${expiryStatus.daysLeft} More Days`}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="mt-2">
                      {/* RFQ details */}
                      {rfqDetails ? (
                        <RFQDetails
                          setOpen={setOpen}
                          rfqDetails={rfqDetails}
                          
                          attachments={attachments}
                          businessDetails={businessDetails}
                          businessAddress={businessAddress}
                        />
                      ) : (
                        <>
                          <span className="text-center">
                            No RFQ details available
                          </span>
                        </>
                      )}

                      {/* Change Request Banner - only show in ongoing update mode */}
                      {isOngoingUpdate && matchedItem?.changeRequest?.length > 0 && (
                        <div className="row mb-3">
                          <div className="col-12">
                            <div
                              className="mb-2 mt-3"
                              style={{
                                background: '#FFFAEB',
                                borderRadius: '12px',
                                border: '2px solid #FDB022',
                              }}
                            >
                              {/* Header */}
                              <div 
                                className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 p-3"
                                style={{
                                  borderBottom: '1px solid #FEDF89',
                                }}
                              >
                                <h5
                                  className="mb-0"
                                  style={{
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    color: '#1f2933',
                                  }}
                                >
                                  Change Request
                                </h5>
                              </div>
                              
                              {/* Content */}
                              <div className="p-3">
                                <div className="mb-2">
                                  <p
                                    className="mb-0"
                                    style={{
                                      fontSize: '15px',
                                      fontWeight: 600,
                                      color: '#1f2933',
                                    }}
                                  >
                                    {matchedItem?.buyerData?.businessName || 'Buyer Business Name'}
                                  </p>
                                  <p
                                    className="mb-0"
                                    style={{
                                      fontSize: '13px',
                                      color: '#9ca3af',
                                      fontStyle: 'italic',
                                    }}
                                  >
                                    {matchedItem?.updatedAt
                                      ? moment(matchedItem.updatedAt).fromNow()
                                      : 'Recently'}
                                  </p>
                                </div>
                                <p
                                  className="mb-0"
                                  style={{ 
                                    fontSize: '14px', 
                                    color: '#374151',
                                    fontStyle: 'italic',
                                    lineHeight: '1.6',
                                  }}
                                >
                                  {matchedItem.changeRequest[
                                    matchedItem.changeRequest.length - 1
                                  ]?.message || 'Buyer has requested some changes to this quotation. Please review the request and update your quote accordingly.'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <Formik
                        initialValues={formData}
                        enableReinitialize
                        validationSchema={openRfqFormValidation}
                        onSubmit={onSubmit}
                      >
                        {({
                          values,
                          errors,
                          touched,
                          handleBlur,
                          handleChange,
                          handleSubmit,
                        }) => (
                          <>
                            <form onSubmit={handleSubmit}>
                              {/* Card wrapper for Apply RFQ Enter Product Details */}
                              <div style={{
                                border: '1px solid #eceff3',
                                borderRadius: '18px',
                                background: '#F3F5F7',
                                boxShadow: '0 4px 16px rgb(15 23 42 / 4%)',
                                fontFamily: "'DM Sans', sans-serif",
                                marginTop: '16px',
                                marginBottom: '16px',
                              }}>
                                {/* Card Header */}
                                <div style={{
                                  padding: '20px 24px',
                                  borderBottom: '1px solid #e5e7eb',
                                }}>
                                  <h3 style={{
                                    margin: 0,
                                    fontSize: '1.1rem',
                                    fontWeight: 700,
                                    color: '#111827',
                                    fontFamily: "'DM Sans', sans-serif",
                                  }}>
                                    Post your Quotation
                                  </h3>
                                </div>

                                {/* Card Body */}
                                <div style={{
                                  padding: '20px 24px',
                                  background: '#F3F5F7',
                                }}>
                                  <div className="row">
                                    <div className="col-12 col-md-12 col-lg-12">
                                      {/* Three Input Fields - Arranged Horizontally (Moved to top) */}
                                      <div className="row mb-3">
                                        <div className="col-12 col-md-4 mb-3 mb-md-0">
                                          <label className="tit-2-a">
                                            Product Quote Price ($)
                                            <span className="text-danger">*</span>
                                          </label>
                                          <input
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
                                            onBlur={handleBlur}
                                            onWheel={(e) => e.currentTarget.blur()}
                                          />
                                          {errors.productQuotePrice &&
                                            touched.productQuotePrice && (
                                              <p className="text-danger">
                                                {errors.productQuotePrice}
                                              </p>
                                            )}
                                        </div>
                                        <div className="col-12 col-md-4 mb-3 mb-md-0">
                                          <label className="tit-2-a">
                                            Estimated Preparation Time (days)
                                            <span className="text-danger">*</span>
                                          </label>
                                          <input
                                            type="number"
                                            id="estimatedPreparationTime"
                                            className="form-control custom-input"
                                            name="estimatedPreparationTime"
                                            min={0}
                                            max={999}
                                            value={
                                              formData?.estimatedPreparationTime
                                            }
                                            onChange={(e) => {
                                              if (e?.target?.value?.length <= 3) {
                                                setFormData((prev: any) => ({
                                                  ...prev,
                                                  estimatedPreparationTime:
                                                    e.target.value,
                                                }));
                                              }
                                            }}
                                            onKeyDown={(event) => {
                                              if (
                                                event.key == '.' ||
                                                event.key === '-'
                                              ) {
                                                event.preventDefault();
                                              }
                                            }}
                                            onWheel={(e) => e.currentTarget.blur()}
                                          />
                                          {errors.estimatedPreparationTime &&
                                            touched.estimatedPreparationTime && (
                                              <p className="text-danger">
                                                {errors.estimatedPreparationTime}
                                              </p>
                                            )}
                                        </div>
                                        <div className="col-12 col-md-4">
                                          <label className="tit-2-a">
                                            Total Estimated Value ($)
                                            <span className="text-danger">*</span>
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
                                            onBlur={handleBlur}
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

                                      {/* Select Product Dropdown */}
                                      <div className="row mb-3">
                                        <div className="col-md-12">
                                          <label className="tit-2-a">
                                            Select Product
                                            <span className="text-danger">*</span>
                                          </label>
                                          <Select
                                            name="product"
                                            placeholder="Select Product"
                                            options={productList}
                                            value={productList?.find(
                                              (item: any) => item?.id === productId
                                            )}
                                            onChange={(e: any) => {
                                              setFormData((prev: any) => ({
                                                ...prev,
                                                product: e?.id,
                                              }));
                                              setProductId(e?.id);
                                            }}
                                          />
                                          {errors.product && touched.product && (
                                            <p className="text-danger">
                                              {errors.product}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      {/* Product Card - New Design */}
                                      {productId && productDetailData?.getProductDetailsById?.data && (
                                        <div className="row mb-4">
                                          <div className="col-12">
                                            <div style={{
                                              backgroundColor: '#fff',
                                              borderRadius: '12px',
                                              border: '1px solid #e5e7eb',
                                              padding: '16px',
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '16px',
                                              position: 'relative',
                                            }}>
                                              {/* Product Image - Larger Square */}
                                              <div style={{
                                                width: '80px',
                                                height: '80px',
                                                backgroundColor: '#f3f4f6',
                                                borderRadius: '8px',
                                                flexShrink: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                overflow: 'hidden',
                                              }}>
                                                {productDetailData?.getProductDetailsById?.data?.image ? (
                                                  <img
                                                    src={productDetailData?.getProductDetailsById?.data?.image}
                                                    alt="Product"
                                                    style={{
                                                      width: '100%',
                                                      height: '100%',
                                                      objectFit: 'cover',
                                                    }}
                                                  />
                                                ) : (
                                                  <div style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    backgroundColor: '#e5e7eb',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: '#9ca3af',
                                                    fontSize: '24px',
                                                  }}>
                                                    📦
                                                  </div>
                                                )}
                                              </div>

                                              {/* Product Info Section */}
                                              <div style={{ 
                                                flex: '1 1 auto',
                                                minWidth: 0,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '4px',
                                              }}>
                                                {/* Product Name - Bold */}
                                                <div style={{ 
                                                  fontSize: '16px', 
                                                  fontWeight: 700, 
                                                  color: '#111827',
                                                  lineHeight: '1.4',
                                                }}>
                                                  {productDetailData?.getProductDetailsById?.data?.productName || 'N/A'}
                                                </div>
                                                
                                                {/* Product Details - HSN Code, Category, SubCategory */}
                                                <div style={{ 
                                                  fontSize: '14px', 
                                                  color: '#6b7280',
                                                  lineHeight: '1.4',
                                                }}>
                                                  {[
                                                    formData?.hsnCode || hsnCode || productDetailData?.getProductDetailsById?.data?.attributes?.hsnCode,
                                                    selectedCategory,
                                                    selectedSubCategory
                                                  ].filter(Boolean).join(', ') || 'N/A'}
                                                </div>
                                              </div>

                                              {/* Right Section - Rating and Actions */}
                                              <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                flexShrink: 0,
                                              }}>
                                                {/* Rating Badge - Always Display */}
                                                <div style={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  gap: '4px',
                                                  backgroundColor: '#fff',
                                                  border: '1px solid #e5e7eb',
                                                  padding: '6px 12px',
                                                  borderRadius: '8px',
                                                  fontSize: '14px',
                                                  fontWeight: 600,
                                                  color: '#111827',
                                                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                                                }}>
                                                  <span>
                                                    {(productDetailData?.getProductDetailsById?.data?.rating || 
                                                      productDetailData?.getProductDetailsById?.data?.ratingValue || 
                                                      4.7)?.toFixed(1)}
                                                  </span>
                                                  <span style={{ color: '#000', fontSize: '16px', lineHeight: '1' }}>★</span>
                                                </div>

                                                {/* Three Dots Menu Icon with Dropdown */}
                                                <div style={{ position: 'relative' }} data-product-menu>
                                                  <button
                                                    type="button"
                                                    style={{
                                                      background: 'transparent',
                                                      border: 'none',
                                                      cursor: 'pointer',
                                                      padding: '4px',
                                                      display: 'flex',
                                                      alignItems: 'center',
                                                      justifyContent: 'center',
                                                      color: '#6b7280',
                                                      fontSize: '20px',
                                                    }}
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      setShowProductMenu(!showProductMenu);
                                                    }}
                                                  >
                                                    <i className="bi bi-three-dots-vertical"></i>
                                                  </button>

                                                  {/* Dropdown Menu */}
                                                  {showProductMenu && (
                                                    <div
                                                      style={{
                                                        position: 'absolute',
                                                        right: 0,
                                                        top: '100%',
                                                        marginTop: '8px',
                                                        backgroundColor: '#fff',
                                                        border: '1px solid #e5e7eb',
                                                        borderRadius: '8px',
                                                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                                        zIndex: 1000,
                                                        minWidth: '150px',
                                                      }}
                                                      onClick={(e) => e.stopPropagation()}
                                                    >
                                                      <button
                                                        type="button"
                                                        style={{
                                                          width: '100%',
                                                          padding: '10px 16px',
                                                          background: 'transparent',
                                                          border: 'none',
                                                          textAlign: 'left',
                                                          cursor: 'pointer',
                                                          color: '#dc2626',
                                                          fontSize: '14px',
                                                          transition: 'background-color 0.2s',
                                                        }}
                                                        onMouseEnter={(e) => {
                                                          e.currentTarget.style.backgroundColor = '#fef2f2';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                          e.currentTarget.style.backgroundColor = 'transparent';
                                                        }}
                                                        onClick={() => {
                                                          setProductId('');
                                                          setFormData((prev: any) => ({
                                                            ...prev,
                                                            product: '',
                                                            category: '',
                                                            subCategory: '',
                                                            hsnCode: '',
                                                          }));
                                                          setSelectedCategory('');
                                                          setSelectedCategoryId('');
                                                          setSelectedSubCategory('');
                                                          setSelectedSubCategoryId('');
                                                          setHsnCode('');
                                                          setShowProductMenu(false);
                                                        }}
                                                      >
                                                        Remove Product
                                                      </button>
                                                    </div>
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Pickup Address */}
                              <ContentCard title="Select your Pickup address">
                                {/* Address Cards List */}
                                {addresses.length > 0 && (
                                  <div style={{ marginBottom: '20px' }}>
                                    {addresses
                                      .sort((a, b) => {
                                        // Sort: default addresses first, then others
                                        const aIsDefault = a.id?.startsWith('default-');
                                        const bIsDefault = b.id?.startsWith('default-');
                                        if (aIsDefault && !bIsDefault) return -1;
                                        if (!aIsDefault && bIsDefault) return 1;
                                        return 0;
                                      })
                                      .map((address) => (
                                        <AddressCard
                                          key={address.id}
                                          address={address}
                                          isSelected={selectedAddressId === address.id}
                                          isLinkedToProduct={address.id?.startsWith('default-')}
                                          onSelect={() => {
                                            setSelectedAddressId(address.id);
                                            // Update formData with selected address
                                            setFormData((prev: any) => ({
                                              ...prev,
                                              addressLine1: address.addressLine1,
                                              addressLine2: address.addressLine2 || '',
                                              country: address.country,
                                              city: address.city,
                                              state: address.state,
                                              zipCode: address.zipCode,
                                            }));
                                          }}
                                        />
                                      ))}
                                  </div>
                                )}

                                {/* Add New Address Form */}
                                {showAddAddressForm ? (
                                  <div style={{ marginBottom: '20px' }}>
                                    <div className="row">
                                      <div className="col-12 col-md-6 col-lg-5">
                                        <AddressComponent
                                          values={{
                                            addressLine1: newAddressData.addressLine1,
                                            addressLine2: newAddressData.addressLine2,
                                            country: newAddressData.country,
                                            city: newAddressData.city,
                                            state: newAddressData.state,
                                            zipCode: newAddressData.zipCode,
                                          }}
                                          errors={{}}
                                          touched={{}}
                                          handleChange={(e: any) => {
                                            setNewAddressData((prev: any) => ({
                                              ...prev,
                                              [e.target.name]: e.target.value,
                                            }));
                                          }}
                                          handleCountryChange={handleCountryChange}
                                          countriesAndStates={countriesAndStates}
                                          getCities={getCities}
                                          setFormData={(updater: any) => {
                                            if (typeof updater === 'function') {
                                              setNewAddressData((prev: any) => updater(prev));
                                            } else {
                                              setNewAddressData((prev: any) => ({ ...prev, ...updater }));
                                            }
                                          }}
                                          states={states}
                                          cities={cities}
                                        />
                                        <div className="d-flex gap-2 mt-3">
                                          <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={() => {
                                              // Validate required fields
                                              if (
                                                newAddressData.addressLine1 &&
                                                newAddressData.country &&
                                                newAddressData.city &&
                                                newAddressData.state &&
                                                newAddressData.zipCode
                                              ) {
                                                const newAddress = {
                                                  id: 'address-' + Date.now(),
                                                  companyName: newAddressData.companyName || '',
                                                  addressLine1: newAddressData.addressLine1,
                                                  addressLine2: newAddressData.addressLine2 || '',
                                                  city: newAddressData.city,
                                                  state: newAddressData.state,
                                                  country: newAddressData.country,
                                                  zipCode: newAddressData.zipCode,
                                                  contactName: newAddressData.contactName || '',
                                                  phone: newAddressData.phone || '',
                                                  email: newAddressData.email || '',
                                                };
                                                setAddresses((prev) => [...prev, newAddress]);
                                                setSelectedAddressId(newAddress.id);
                                                // Update formData with new address
                                                setFormData((prev: any) => ({
                                                  ...prev,
                                                  addressLine1: newAddress.addressLine1,
                                                  addressLine2: newAddress.addressLine2,
                                                  country: newAddress.country,
                                                  city: newAddress.city,
                                                  state: newAddress.state,
                                                  zipCode: newAddress.zipCode,
                                                }));
                                                // Reset form
                                                setNewAddressData({
                                                  addressLine1: '',
                                                  addressLine2: '',
                                                  country: '',
                                                  city: '',
                                                  state: '',
                                                  zipCode: '',
                                                  companyName: '',
                                                  contactName: '',
                                                  phone: '',
                                                  email: '',
                                                });
                                                setShowAddAddressForm(false);
                                              } else {
                                                toast.error('Please fill all required address fields');
                                              }
                                            }}
                                          >
                                            Save Address
                                          </button>
                                          <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => {
                                              setShowAddAddressForm(false);
                                              setNewAddressData({
                                                addressLine1: '',
                                                addressLine2: '',
                                                country: '',
                                                city: '',
                                                state: '',
                                                zipCode: '',
                                                companyName: '',
                                                contactName: '',
                                                phone: '',
                                                email: '',
                                              });
                                            }}
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn"
                                    style={{
                                      backgroundColor: '#fff',
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                      padding: '10px 16px',
                                      color: '#374151',
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      fontFamily: "'DM Sans', sans-serif",
                                      fontSize: '14px',
                                      transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = '#f9fafb';
                                      e.currentTarget.style.borderColor = '#d1d5db';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = '#fff';
                                      e.currentTarget.style.borderColor = '#e5e7eb';
                                    }}
                                    onClick={() => setShowAddAddressForm(true)}
                                  >
                                    <span style={{ fontSize: '18px', lineHeight: '1' }}>+</span>
                                    Add New Address
                                  </button>
                                )}
                              </ContentCard>

                            {/* Package dimension/weight */}
                            <ContentCard
                              title={
                                <>
                                  Package Dimensions & Weight
                                  <span className="text-danger">*</span>
                                  <Tooltip>
                                    <RecommendedDimensions />
                                  </Tooltip>
                                </>
                              }
                            >
                              {packages.map((packageItem, index) => (
                                <div
                                  className="position-relative"
                                  key={index}
                                  style={{
                                    paddingBottom: index < packages.length - 1 ? '24px' : '0',
                                    marginBottom: index < packages.length - 1 ? '24px' : '0',
                                    borderBottom: index < packages.length - 1 ? '1px solid #e5e7eb' : 'none',
                                  }}
                                >
                                  {/* Package Dimensions & Weight - Single Row */}
                                  <div
                                    className="d-flex flex-wrap align-items-center"
                                    style={{ gap: '12px', marginBottom: '8px' }}
                                  >
                                    {/* Dimension Unit Dropdown */}
                                    <select
                                      className="form-select"
                                      style={{
                                        width: 'auto',
                                        minWidth: '80px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                      value={packageItem.dimension.unit || ''}
                                      onChange={(e) =>
                                        handleDimensionChange(index, 'unit', e.target.value)
                                      }
                                    >
                                      <option value="">CM</option>
                                      <option value="cm">CM</option>
                                      <option value="in">IN</option>
                                    </select>

                                    {/* Length Input */}
                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="Length"
                                      min={1}
                                      step={1}
                                      value={packageItem.dimension.length}
                                      onKeyDown={(event) => {
                                        if (event.key === '.' || event.key === '-') {
                                          event.preventDefault();
                                        }
                                      }}
                                      onChange={(e) =>
                                        handleDimensionChange(index, 'length', e.target.value)
                                      }
                                      onWheel={(e) => e.currentTarget.blur()}
                                      style={{
                                        flex: '1 1 120px',
                                        minWidth: '120px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                    />

                                    {/* Width Input */}
                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="Width"
                                      min={1}
                                      step={1}
                                      value={packageItem.dimension.width}
                                      onKeyDown={(event) => {
                                        if (event.key === '.' || event.key === '-') {
                                          event.preventDefault();
                                        }
                                      }}
                                      onChange={(e) =>
                                        handleDimensionChange(index, 'width', e.target.value)
                                      }
                                      onWheel={(e) => e.currentTarget.blur()}
                                      style={{
                                        flex: '1 1 120px',
                                        minWidth: '120px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                    />

                                    {/* Height Input */}
                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="Height"
                                      min={1}
                                      step={1}
                                      value={packageItem.dimension.height}
                                      onKeyDown={(event) => {
                                        if (event.key === '.' || event.key === '-') {
                                          event.preventDefault();
                                        }
                                      }}
                                      onChange={(e) =>
                                        handleDimensionChange(index, 'height', e.target.value)
                                      }
                                      onWheel={(e) => e.currentTarget.blur()}
                                      style={{
                                        flex: '1 1 120px',
                                        minWidth: '120px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                    />

                                    {/* Weight Unit Dropdown */}
                                    <select
                                      className="form-select"
                                      style={{
                                        width: 'auto',
                                        minWidth: '80px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                      value={packageItem.weight.unit || ''}
                                      onChange={(e) =>
                                        handleWeightChange(index, 'unit', e.target.value)
                                      }
                                    >
                                      <option value="">KG</option>
                                      <option value="kg">KG</option>
                                      <option value="lbs">LBS</option>
                                    </select>

                                    {/* Weight Input */}
                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="Weight"
                                      min={1}
                                      value={packageItem.weight.noOfboxes}
                                      onChange={(e) =>
                                        handleWeightChange(index, 'noOfboxes', e.target.value)
                                      }
                                      onKeyDown={(event) => {
                                        if (event.key === '.' || event.key === '-') {
                                          event.preventDefault();
                                        }
                                      }}
                                      onWheel={(e) => e.currentTarget.blur()}
                                      style={{
                                        flex: '1 1 120px',
                                        minWidth: '120px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                    />

                                    {/* No. of Box Input */}
                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="No. of Box"
                                      step={1}
                                      min={1}
                                      value={packageItem.numberOfBoxes}
                                      onKeyDown={(event) => {
                                        if (event.key === '.' || event.key === '-') {
                                          event.preventDefault();
                                        }
                                      }}
                                      onChange={(e) =>
                                        handleNumberOfBoxesChange(index, e.target.value)
                                      }
                                      onWheel={(e) => e.currentTarget.blur()}
                                      style={{
                                        flex: '1 1 120px',
                                        minWidth: '120px',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                      }}
                                    />

                                    {/* Delete icon */}
                                    {index > 0 && (
                                      <img
                                        src={trash.src}
                                        alt="delete"
                                        onClick={() => removePackage(index)}
                                        className="cursor-pointer"
                                        style={{
                                          width: '20px',
                                          height: '20px',
                                          marginLeft: 'auto',
                                        }}
                                      />
                                    )}
                                  </div>
                                </div>
                              ))}

                              {/* Add another package link */}
                              <button
                                type="button"
                                onClick={() => addPackage()}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  padding: 0,
                                  color: '#0088FF',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  marginTop: '12px',
                                }}
                              >
                                <span style={{ fontSize: '18px' }}>+</span>
                                Add another package
                              </button>

                              {packageError && (
                                <p className="text-danger mb-0 mt-3">{PACKAGE_DETAILS_REQUIRED}</p>
                              )}
                            </ContentCard>


                            {/* Tracker Requirements */}
                            <ContentCard
                              title={
                                <>
                                  Tracker Requirement
                                  <Tooltip>
                                    At least one tracker is required for each individual pallet.
                                  </Tooltip>
                                </>
                              }
                            >
                              {rfqDetails?.integrityTracker === false && (
                                <div className="bg-secondary py-1 px-2 rounded text-white mb-3">
                                  Buyer has set <strong>Integrity Tracker</strong> as 'No'. If you add trackers, you will be responsible for the charges.
                                </div>
                              )}

                              {/* Tracker fields - single responsive row */}
                              <div className="d-flex flex-wrap align-items-center" style={{ gap: '12px' }}>
                                {/* Required Trackers On */}
                                <div className="flex-fill" style={{ minWidth: '180px' }}>
                                  <label className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
                                    Required Trackers on
                                  </label>
                                  <select
                                    className="form-select"
                                    value={requiredTrackersOn}
                                    onChange={(e) =>
                                      setRequiredTrackersOn(e.target.value as 'per_box' | 'per_pallet')
                                    }
                                    style={{
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                    }}
                                  >
                                    <option value="per_box">Per Box</option>
                                    <option value="per_pallet">Per Pallet</option>
                                  </select>
                                </div>

                                {/* No of Pallets */}
                                <div className="flex-fill" style={{ minWidth: '120px' }}>
                                  <label htmlFor="noOfPallets" className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
                                    No of Pallets
                                  </label>
                                  <input
                                    type="number"
                                    id="noOfPallets"
                                    className="form-control"
                                    min={1}
                                    step={1}
                                    value={formData?.noOfPallets}
                                    onKeyDown={(event) => {
                                      if (event.key === '.' || event.key === '-') {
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
                                    style={{
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                    }}
                                  />
                                </div>

                                {/* Boxes/Pallet */}
                                <div className="flex-fill" style={{ minWidth: '120px' }}>
                                  <label htmlFor="BoxesPerPallet" className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
                                    Boxes/Pallet
                                  </label>
                                  <input
                                    type="number"
                                    id="BoxesPerPallet"
                                    className="form-control"
                                    min={1}
                                    step={1}
                                    value={formData.BoxesPerPallet}
                                    onKeyDown={(event) => {
                                      if (event.key === '.' || event.key === '-') {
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
                                    style={{
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                    }}
                                  />
                                </div>

                                {/* Tracker/Box */}
                                <div className="flex-fill" style={{ minWidth: '120px' }}>
                                  <label htmlFor="TrackerPerPallet" className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
                                    Tracker/Box
                                  </label>
                                  <input
                                    type="number"
                                    id="TrackerPerPallet"
                                    className="form-control"
                                    min={1}
                                    step={1}
                                    value={formData.TrackerPerPallet}
                                    onKeyDown={(event) => {
                                      if (event.key === '.' || event.key === '-') {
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
                                    style={{
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                    }}
                                  />
                                </div>

                                {/* Total Number of Tracker Required */}
                                <div className="flex-fill" style={{ minWidth: '220px' }}>
                                  <label className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
                                    Total Number of Tracker Required
                                  </label>
                                  <input
                                    type="number"
                                    className="form-control"
                                    min={1}
                                    step={1}
                                    value={formData.TrackersRequired}
                                    onKeyDown={(event) => {
                                      if (event.key === '.' || event.key === '-') {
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
                                    style={{
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                    }}
                                  />
                                </div>

                                {/* Cost */}
                                <div className="flex-fill" style={{ minWidth: '160px' }}>
                                  <label className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
                                    Cost
                                  </label>
                                  <div
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      padding: '6px 16px',
                                      borderRadius: '8px',
                                      border: '1px solid #e5e7eb',
                                      backgroundColor: '#ffffff',
                                      minWidth: '120px',
                                      fontSize: '14px',
                                      fontWeight: 600,
                                      color: '#111827',
                                    }}
                                  >
                                    ${' '}
                                    {formData?.trackerCost
                                      ? parseFloat(formData?.trackerCost).toFixed(2)
                                      : '0.00'}
                                  </div>
                                </div>
                              </div>

                              {/* Inventory banner */}
                              <div
                                style={{
                                  marginTop: '16px',
                                  padding: '10px 16px',
                                  borderRadius: '8px',
                                  backgroundColor: '#FFF7D1',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '8px',
                                  fontSize: '14px',
                                  color: '#4b5563',
                                }}
                              >
                                <span>0 Trackers available in your inventory</span>
                                <button
                                  type="button"
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: 0,
                                    color: '#0088FF',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                  }}
                                  onClick={() => {
                                    window.location.href = '/app/tracker-manager';
                                  }}
                                >
                                  Purchase Tracker
                                </button>
                              </div>

                              {trackerDetailsError && (
                                <p className="text-danger mt-3 mb-0">{trackerDetailsError}</p>
                              )}
                            </ContentCard>

                            {/* Additional Notes and Supporting Documents */}
                            <ContentCard title="Additional Notes">
                              <div className="mb-4">
                                <textarea
                                  className="form-control"
                                  name="additionalNotes"
                                  value={formData?.additionalNotes}
                                  onChange={(e) => {
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      additionalNotes: e.target.value,
                                    }));
                                  }}
                                  placeholder="Add any additional details or comments here"
                                  rows={6}
                                  style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    resize: 'vertical',
                                    fontFamily: "'DM Sans', sans-serif",
                                  }}
                                ></textarea>
                                {errors.additionalNotes &&
                                  touched.additionalNotes && (
                                    <p className="text-danger mt-2 mb-0">
                                      {errors.additionalNotes}
                                    </p>
                                  )}
                              </div>

                              {/* Supporting Documents Section */}
                              <div>
                                <label className="form-label mb-2" style={{ color: '#6b7280', fontSize: '14px' }}>
                                  Attach any supporting document (optional)
                                </label>

                                {/* Upload area */}
                                <div
                                  style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '16px 20px',
                                    background: '#fff',
                                    display: 'flex',
                                    justifyContent: 'flex-start',
                                    alignItems: 'center',
                                    minHeight: '72px',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={handleAddSupportingDocs}
                                    style={{
                                      background: '#fff',
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                      padding: '8px 16px',
                                      color: '#374151',
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      fontSize: '14px',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = '#f9fafb';
                                      e.currentTarget.style.borderColor = '#d1d5db';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = '#fff';
                                      e.currentTarget.style.borderColor = '#e5e7eb';
                                    }}
                                  >
                                    <svg
                                      width="20"
                                      height="20"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                      <polyline points="17 8 12 3 7 8"></polyline>
                                      <line x1="12" y1="3" x2="12" y2="15"></line>
                                    </svg>
                                    Add Document
                                  </button>
                                </div>

                                {/* Uploaded documents preview (below upload button) */}
                                {supportingDocs.length > 0 && (
                                  <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {supportingDocs.map((doc: any) => (
                                      <div
                                        key={doc.id}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'space-between',
                                          border: '1px solid #e5e7eb',
                                          borderRadius: '8px',
                                          padding: '10px 14px',
                                          background: '#fff',
                                        }}
                                      >
                                        <span
                                          style={{
                                            fontSize: '14px',
                                            color: '#111827',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                          }}
                                        >
                                          {doc.file?.name}
                                        </span>
                                        <img
                                          src={trash.src}
                                          alt="Remove document"
                                          onClick={() => handleRemoveSupportingDoc(doc.id)}
                                          style={{ width: '18px', height: '18px', cursor: 'pointer', marginLeft: '12px' }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </ContentCard>
                              {/* Footer Section with Further Negotiation and Action Buttons */}
                              <div
                                style={{
                                  borderTop: '1px solid #e5e7eb',
                                  paddingTop: '24px',
                                  marginTop: '24px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  flexWrap: 'wrap',
                                  gap: '16px',
                                }}
                              >
                                {/* Further Negotiation Possible */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <label
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      cursor: 'pointer',
                                      margin: 0,
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={formData.furtherNegotiationPossible === 'Yes'}
                                      onChange={(e) => {
                                        handleFurtherNegotiationChange({
                                          target: { value: e.target.checked ? 'Yes' : 'No' },
                                        } as any);
                                      }}
                                      style={{
                                        width: '18px',
                                        height: '18px',
                                        cursor: 'pointer',
                                        accentColor: '#2563eb',
                                      }}
                                    />
                                    <span style={{ color: '#374151', fontSize: '14px', fontWeight: 500 }}>
                                      Further Negotiation Possible
                                      <span className="text-danger">*</span>
                                    </span>
                                  </label>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                  <button
                                    type="button"
                                    onClick={() => router.back()}
                                    style={{
                                      background: '#fff',
                                      border: '1px solid #e5e7eb',
                                      borderRadius: '8px',
                                      padding: '10px 24px',
                                      color: '#374151',
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      fontSize: '14px',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = '#f9fafb';
                                      e.currentTarget.style.borderColor = '#d1d5db';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = '#fff';
                                      e.currentTarget.style.borderColor = '#e5e7eb';
                                    }}
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={loading || sendFormLoading}
                                    style={{
                                      background: loading || sendFormLoading ? '#9ca3af' : 'rgb(30 56 97)',
                                      border: 'none',
                                      borderRadius: '8px',
                                      padding: '10px 24px',
                                      color: '#fff',
                                      fontWeight: 500,
                                      cursor: loading || sendFormLoading ? 'not-allowed' : 'pointer',
                                      fontSize: '14px',
                                    }}
                                    onMouseEnter={(e) => {
                                      if (!loading && !sendFormLoading) {
                                        e.currentTarget.style.background = '#1d4ed8';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (!loading && !sendFormLoading) {
                                        e.currentTarget.style.background = '#2563eb';
                                      }
                                    }}
                                  >
                                    {!loading && !sendFormLoading ? (
                                      isOngoingUpdate ? 'Update Quote' : 'Submit'
                                    ) : (
                                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span
                                          className="spinner-border spinner-border-sm"
                                          role="status"
                                          aria-hidden="true"
                                          style={{ width: '14px', height: '14px', borderWidth: '2px' }}
                                        ></span>
                                        {isOngoingUpdate ? 'Updating...' : 'Loading...'}
                                      </span>
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Error message for Further Negotiation */}
                              {errors.furtherNegotiationPossible &&
                                touched.furtherNegotiationPossible && (
                                  <p className="text-danger mt-2 mb-0">
                                    {errors.furtherNegotiationPossible}
                                  </p>
                                )}
                            </form>
                          </>
                        )}
                      </Formik>
                    </div>
                    {open && (
                      <Filters
                        onClose={() => setOpen(false)}
                        content={rfqDetails?.detailRequirements}
                        isParse
                      />
                    )}
                  </div>
                </Spinner>
              </div>
            </div>
          </div>
        </div>
        
        {/* Stock Warning Modal */}
        <StockWarningModal
          show={showStockWarning}
          message={stockWarningMessage}
          onCancel={handleStockWarningCancel}
          onProceed={handleStockWarningProceed}
          isLoading={loading}
        />
      </div>
    </section>
  );
};

export default RfqOpenSendQuote;
