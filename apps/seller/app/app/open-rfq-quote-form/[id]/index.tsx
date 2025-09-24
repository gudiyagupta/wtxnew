'use client';
// third party
import { useParams, useRouter } from 'next/navigation';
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
import { RecommendedDimensions } from 'apps/seller/components';
// api
import { GET_SELLER_RFQ_DETAIL } from 'apps/seller/graphql/queries/rfq';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { CHECK_PRODUCT_STOCK } from 'apps/seller/graphql/queries';
import StockWarningModal from '../../../../components/modal/StockWarningModal';

const RfqOpenSendQuote = (props: any) => {
  const { id } = useParams();
  const {
    currentSeller,
    setcurrentSeller,
    sendForm,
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
  // open rfq list
  const { data: openRfqData, loading: openrfqloading } = useQuery(
    GET_SELLER_RFQ_DETAIL,
    {
      variables: { rfqId: id, rfqType: 'Open' },
    }
  );

  // Stock verification query
  const [checkProductStock] = useLazyQuery(CHECK_PRODUCT_STOCK);
  const matchedItem = openRfqData?.getRFQDetails?.data?.rfqData;

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  useEffect(() => {
    if (matchedItem) {
      fetchDetails(matchedItem);
    }
  }, [matchedItem]);

  const fetchDetails = (matchedItem: any) => {
    setShowSpinner(true);
    try {
      setRfqDetails(matchedItem);
      setAttachments(matchedItem?.attachments);
      setBusinessDetails(matchedItem?.buyerData);
      setBusinessAddress(matchedItem?.buyerData?.address[0]);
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

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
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

    // Store the quote data for later submission
    setPendingQuoteData({
      rfqId: id,
      input: input,
      sellerId: currentSeller,
    });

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

      // Debug logging
      console.log('Stock check result:', stockCheckResult.data?.checkProductStock);

      if (stockCheckResult.data?.checkProductStock?.success === false) {
        toast.error(stockCheckResult.data?.checkProductStock?.message);
        return;
      }

      if (stockCheckResult.data?.checkProductStock?.warning === true) {
        console.log('Warning detected, showing modal');
        setStockWarningMessage(stockCheckResult.data?.checkProductStock?.message);
        setShowStockWarning(true);
        return;
      }

      // If stock check passes, proceed with quote submission
      await submitQuote();
    } catch (error: any) {
      toast.dismiss(stockCheckToastId);
      setLoading(false);
      toast.error('Error checking stock: ' + error.message);
      return;
    }
  };

  // Function to actually submit the quote
  const submitQuote = async () => {
    if (!pendingQuoteData) return;

    setLoading(true);
    const toastId = toast.loading('Loading...');
    try {
      // api calling - send open RFQ quote
      const { data } = await sendForm({
        variables: pendingQuoteData,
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
        setTimeout(() => {
          window.location.href = '/app/rfq';
        }, 1000);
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
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card_header">
                <Spinner show={showSpinner || openrfqloading}>
                  <div className="profile_header">
                    <div className="d-flex align-items-center">
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle">
                        Open RFQ
                      </h5>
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
                        />
                      ) : (
                        <>
                          <span className="text-center">
                            No RFQ details available
                          </span>
                        </>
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
                              <h3 className="mb-2 mt-4">
                                Enter details for Quote
                              </h3>

                              <div className="row">
                                <div className="col-12 col-md-6 col-lg-5 mt-3">
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <label className="tit-2-a">
                                        Select Product
                                        <span className="text-danger">*</span>
                                      </label>
                                      <Select
                                        name="product"
                                        placeholder="Select Product"
                                        options={productList}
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
                                        value={
                                          selectedCategory
                                            ? selectedCategory
                                            : ''
                                        }
                                        // disabled={selectedCategory ? true : false}
                                        disabled
                                      />
                                      {errors.category && touched.category && (
                                        <p className="text-danger">
                                          {errors.category}
                                        </p>
                                      )}
                                    </div>
                                  </div>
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
                                        value={
                                          selectedSubCategory
                                            ? selectedSubCategory
                                            : ''
                                        }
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

                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <label className="tit-2-a">HS Code</label>
                                      <input
                                        type="text"
                                        id="hsnCode"
                                        className="form-control custom-input"
                                        name="hsnCode"
                                        value={
                                          hsnCode !== '' ||
                                          hsnCode !== null ||
                                          hsnCode !== undefined
                                            ? formData?.hsnCode
                                            : hsnCode
                                        }
                                        disabled={
                                          hsnCode !== '' ||
                                          hsnCode !== null ||
                                          hsnCode !== undefined
                                            ? true
                                            : false
                                        }
                                        onChange={(e) => {
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            hsnCode: e.target.value,
                                          }));
                                        }}
                                        onWheel={(e) => e.currentTarget.blur()}
                                      />
                                      {errors.hsnCode && touched.hsnCode && (
                                        <p className="text-danger">
                                          {errors.hsnCode}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="row mb-2">
                                    <div className="col-md-12">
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
                                  </div>
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <label className="tit-2-a">
                                        Estimated Preparation Time (Days)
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
                                  </div>

                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <label className="tit-2-a">
                                        {' '}
                                        Overall Estimated Invoice amount ($)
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
                                </div>
                              </div>

                              {/* Pickup Address */}
                              <h3 className="mb-2 mt-4">Pickup Address</h3>
                              <div className="row">
                                <div className="col-12 col-md-6 col-lg-5 mt-3">
                                  {/* address component */}
                                  <AddressComponent
                                    values={values}
                                    errors={errors}
                                    touched={touched}
                                    handleChange={handleChange}
                                    handleCountryChange={handleCountryChange}
                                    countriesAndStates={countriesAndStates}
                                    getCities={getCities}
                                    setFormData={setFormData}
                                    states={states}
                                    cities={cities}
                                  />
                                </div>
                              </div>

                              {/* Package dimension/weight */}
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
                                      {packages.map((packageItem, index) => (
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
                                                    type="number"
                                                    id="length"
                                                    className="form-control rounded-2"
                                                    placeholder="Length"
                                                    min={1}
                                                    step={1}
                                                    value={
                                                      packageItem.dimension
                                                        .length
                                                    }
                                                    onKeyDown={(event) => {
                                                      if (
                                                        event.key == '.' ||
                                                        event.key === '-'
                                                      ) {
                                                        event.preventDefault();
                                                      }
                                                    }}
                                                    onChange={(e) =>
                                                      handleDimensionChange(
                                                        index,
                                                        'length',
                                                        e.target.value
                                                      )
                                                    }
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
                                                    type="number"
                                                    id="width"
                                                    className="form-control rounded-2"
                                                    min={1}
                                                    step={1}
                                                    placeholder="Width"
                                                    onKeyDown={(event) => {
                                                      if (
                                                        event.key == '.' ||
                                                        event.key === '-'
                                                      ) {
                                                        event.preventDefault();
                                                      }
                                                    }}
                                                    onChange={(e) =>
                                                      handleDimensionChange(
                                                        index,
                                                        'width',
                                                        e.target.value
                                                      )
                                                    }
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
                                                    type="number"
                                                    id="height"
                                                    className="form-control rounded-2"
                                                    placeholder="Height"
                                                    min={1}
                                                    step={1}
                                                    onKeyDown={(event) => {
                                                      if (
                                                        event.key == '.' ||
                                                        event.key === '-'
                                                      ) {
                                                        event.preventDefault();
                                                      }
                                                    }}
                                                    onChange={(e) =>
                                                      handleDimensionChange(
                                                        index,
                                                        'height',
                                                        e.target.value
                                                      )
                                                    }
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
                                                  >
                                                    CM
                                                  </option>
                                                  <option
                                                    value="in"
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
                                                    type="number"
                                                    id="weight"
                                                    min={1}
                                                    className="form-control me-2 w-50"
                                                    placeholder=""
                                                    value={
                                                      packageItem.weight
                                                        .noOfboxes
                                                    }
                                                    onChange={(e) =>
                                                      handleWeightChange(
                                                        index,
                                                        'noOfboxes',
                                                        e.target.value
                                                      )
                                                    }
                                                    onKeyDown={(event) => {
                                                      if (
                                                        event.key == '.' ||
                                                        event.key === '-'
                                                      ) {
                                                        event.preventDefault();
                                                      }
                                                    }}
                                                    onWheel={(e) =>
                                                      e.currentTarget.blur()
                                                    }
                                                  />
                                                  <select
                                                    className="input-group-text dropdown_small_screen"
                                                    id="weightUnit"
                                                    value={
                                                      packageItem.weight.unit
                                                    }
                                                    onChange={(e) =>
                                                      handleWeightChange(
                                                        index,
                                                        'unit',
                                                        e.target.value
                                                      )
                                                    }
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
                                                    >
                                                      KG
                                                    </option>
                                                    <option
                                                      value="lbs"
                                                      className="text-start"
                                                    >
                                                      LBS
                                                    </option>
                                                  </select>
                                                </div>
                                              </div>

                                              {/* # No. of Boxes */}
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
                                                  step={1}
                                                  min={1}
                                                  value={
                                                    packageItem.numberOfBoxes
                                                  }
                                                  onKeyDown={(event) => {
                                                    if (
                                                      event.key == '.' ||
                                                      event.key === '-'
                                                    ) {
                                                      event.preventDefault();
                                                    }
                                                  }}
                                                  onChange={(e) =>
                                                    handleNumberOfBoxesChange(
                                                      index,
                                                      e.target.value
                                                    )
                                                  }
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
                                                onClick={() =>
                                                  removePackage(index)
                                                }
                                                className="cursor-pointer"
                                              />
                                            </div>
                                            {/* This one is for bigger screens... */}
                                            {index > 0 && (
                                              <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                                <img
                                                  src={trash.src}
                                                  alt="del icon"
                                                  onClick={() =>
                                                    removePackage(index)
                                                  }
                                                  className="cursor-pointer"
                                                />
                                              </div>
                                            )}
                                          </div>
                                        </>
                                      ))}
                                      <div
                                        className="col-3 d-flex my-4 tit-11 cursor-pointer package_container"
                                        onClick={() => addPackage()}
                                      >
                                        <i className="bi bi-plus mx-2 add_package_icon"></i>
                                        <p className="mb-0 mt-1">
                                          {' '}
                                          Add another package
                                        </p>
                                      </div>
                                      {packageError && (
                                        <p className="text-danger mb-0">
                                          {PACKAGE_DETAILS_REQUIRED}
                                        </p>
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
                                    <label
                                      htmlFor="noOfPallets"
                                      className="me-1"
                                    >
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
                                      value={formData.BoxesPerPallet}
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
                                      value={formData.TrackerPerPallet}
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
                                    />
                                  </div>
                                  {/* Trackers Required */}
                                  <div className="d-flex align-items-center overflow_break_word me-1">
                                    <label
                                      htmlFor="TrackerRequired"
                                      className="me-1"
                                    >
                                      Trackers Required
                                     
                                    </label>
                                    <input
                                      type="number"
                                      id="TrackerRequired"
                                      className="form-control rounded-2 mw_120px"
                                      min={1}
                                      step={1}
                                      disabled={true}
                                      value={formData.TrackersRequired}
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
                                          TrackersRequired: e.target.value,
                                        }));
                                      }}
                                      onWheel={(e) => e.currentTarget.blur()}
                                    />
                                  </div>

                                  {/* Total Cost $ */}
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

                              {/* Additional Notes */}
                              <div className="row">
                                <h5 className="mb-2 mt-4">
                                  Additional Notes
                                  <span className="text-danger">*</span>
                                </h5>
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
                                      onBlur={(e) => {
                                        handleBlur(e);
                                      }}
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

                              {/* Further Negotiation Possible */}
                              <div className="row">
                                <h5 className="mb-2 mt-4">
                                  {' '}
                                  Further Negotiation Possible
                                  <span className="text-danger">*</span>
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
                                        onChange={
                                          handleFurtherNegotiationChange
                                        }
                                        className="mx-1"
                                        name="furtherNegotiationPossible"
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
                                        onChange={
                                          handleFurtherNegotiationChange
                                        }
                                        className="mx-1"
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

                              {/* Submit Quote */}
                              <div className="row mt-8 mb-15 submit_quote_btn">
                                <div className="col-12 col-12 p-0">
                                  <button
                                    className="btn btn-submit"
                                    disabled={loading || sendFormLoading}
                                    type="submit"
                                  >
                                    {!loading || !sendFormLoading ? (
                                      'Submit Quote'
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
