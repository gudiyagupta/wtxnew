'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Formik } from 'formik';
import { useMutation, useQuery, useLazyQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import parse from 'html-react-parser';

// static imports
import backButton from '../../../../assets/Chevron-left.png';
import trash from '../../../../assets/trash.png';
import Filters from '../../../../components/modal/view-full-screen';
import {
  GET_TOTAL_COST,
  INVITED_RFQ_SEND_QUOTE_FORM,
} from '../../../../graphql/mutation/rfq';
import { GET_SELLER_RFQ_DETAIL } from '../../../../graphql/queries/rfq';
import rfqQuoteFormValidation from '../../../../validations/rfqQuoteFormValidation';
import { GET_PRODUCT_DETAILS } from '../../../../graphql/queries/product';
import { formatDate, getFileType } from 'apps/seller/utils/functions';
import {
  businessProps,
  Dimension,
  InvitedRfqProps,
  Package,
  Weight,
} from '../../open-rfq-quote-form/interfaces';
import AddressComponent from '../../open-rfq-quote-form/AddressComponent';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import BankConfirmationModal from 'apps/seller/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_INVITED_RFQ_QUOTE_SUBMIT } from 'apps/seller/constants';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { RecommendedDimensions } from 'apps/seller/components';
import { CHECK_PRODUCT_STOCK } from 'apps/seller/graphql/queries';
import StockWarningModal from '../../../../components/modal/StockWarningModal';

const InvitedRfqSumbitQuote = (props: any) => {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [productId, setProductId] = useState('');
  const [rfqStatus, setRfqStatus] = useState('');
  const [rfqDetails, setRfqDetails] = useState<InvitedRfqProps>();
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [open, setOpen] = useState<boolean>(false);
  
  // Stock verification state
  const [showStockWarning, setShowStockWarning] = useState(false);
  const [stockWarningMessage, setStockWarningMessage] = useState('');
  const [pendingQuoteData, setPendingQuoteData] = useState<any>(null);

  // send invite RFQ quote
  const { data: openRfqData, loading: invitedListLoading } = useQuery(
    GET_SELLER_RFQ_DETAIL,
    {
      variables: { rfqId: id, rfqType: 'Invited' },
      skip: !id,
      fetchPolicy: 'network-only',
    }
  );
  const matchedItem = openRfqData?.getRFQDetails?.data?.rfqData;
  console.log('matchedItem', matchedItem);
  const [sendForm] = useMutation(INVITED_RFQ_SEND_QUOTE_FORM);
  // get total cost
  const [getTotalCost] = useMutation(GET_TOTAL_COST);
  
  // Stock verification query
  const [checkProductStock] = useLazyQuery(CHECK_PRODUCT_STOCK);

  // fetch plaid details
  const { data: bankListData } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });

  const [error, setError] = useState('');
  const [trackerDetailsError, setTrackerDetailsError] = useState('');

  const [currentSeller, setcurrentSeller] = useState<any>(null);

  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [bankList, setBankList] = useState([]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // const [location, setLocation] = useState({
  //   address1: '',
  //   address2: '',
  //   country: '',
  //   state: '',
  //   city: '',
  //   pincode: '',
  // });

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
    setFormData({
      ...formData,
      furtherNegotiationPossible: e.target.value,
    });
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

  // function to handle submit invited RFQ send quote form
  const onSubmit = async (values: any) => {
    setTrackerDetailsError('');
    setError('');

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
        setError('Package Dimensions/Weight is required');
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
      HSNCode: formData?.hsnCode,
      additionalNotes: formData?.additionalNotes,
      categoryId: formData?.category,
      estimateTime: [parseInt(formData.estimatedPreparationTime)],
      furtherNegotiationPossible:
        formData.furtherNegotiationPossible === 'Yes' ? true : false,
      overallPrice: parseFloat(formData.estimatedInvoiceAmount),
      packageDimensions: newPackageDimensions,
      pickUpAddress: {
        zipCode: formData?.zipCode,
        state: formData?.state,
        country: formData?.country,
        city: formData?.city,
        addressLine2: formData?.addressLine2,
        addressLine1: formData?.addressLine1,
      },
      productId: formData?.product,
      subCategoryId: formData?.subCategory,
      productQuotePrice: parseFloat(formData.productQuotePrice),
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
          productId: formData?.product,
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
      // api calling - send invited RFQ quote
      const { data } = await sendForm({
        variables: pendingQuoteData,
      });

      // track mixpanel event
      trackMixpanelEvent(TRACK_INVITED_RFQ_QUOTE_SUBMIT, {
        success: data?.insertInviteRFQQuote?.success,
      });

      if (data?.insertInviteRFQQuote?.success === false) {
        toast.dismiss(toastId);
        if (!data?.insertInviteRFQQuote?.isBankAdded) {
          setShoBankConfimation(true);
        } else {
          toast.error(data?.insertInviteRFQQuote?.message);
        }
      } else {
        toast.dismiss(toastId);
        toast.success(data?.insertInviteRFQQuote?.message);
        setTimeout(() => {
          window.location.href = '/app/rfq';
        }, 1000);
      }
      setLoading(false);
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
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

  const router = useRouter();

  // const { data: invitedRfqList, loading: invitedListLoading } = useQuery(
  //   GET__INVITED_RFQ_LIST,
  //   {
  //     variables: {
  //       sellerId: currentSeller,
  //     },
  //     skip: !currentSeller,
  //   }
  // );

  useEffect(() => {
    if (matchedItem) {
      fetchDetails(matchedItem);
    }
  }, [matchedItem]);

  const fetchDetails = (matchedItem: any) => {
    try {
      setShowSpinner(true);

      // if (matchedItem?.farmLocation?.country) {
      // get states
      handleCountryChange(matchedItem?.farmLocation?.country);
      // get cities
      if (matchedItem?.farmLocation?.state) {
        getCities(
          matchedItem?.farmLocation?.state,
          matchedItem?.farmLocation?.country
        );
      }

      setRfqDetails(matchedItem);
      setBusinessDetails(matchedItem?.buyerData);
      setRfqStatus(matchedItem?.status);
      setProductId(matchedItem?.productId);
      setFormData({
        ...formData,
        product: matchedItem?.productId,
        hsnCode: matchedItem?.HSNCode,
        addressLine1: matchedItem?.farmLocation?.addressLine1,
        addressLine2: matchedItem?.farmLocation?.addressLine2,
        country: matchedItem?.farmLocation?.country,
        city: matchedItem?.farmLocation?.city,
        state: matchedItem?.farmLocation?.state,
        zipCode: matchedItem?.farmLocation?.zipCode,
        // noOfPallets: '',
        // BoxesPerPallet: '',
        // TrackerPerPallet: '',
        // TrackersRequired: '',
      });
      setShowSpinner(false);
      // }
    } catch (error) {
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
    fetchData();
  }, []);

  const { data: productDetailData, loading: productInfoLoading } = useQuery(
    GET_PRODUCT_DETAILS,
    {
      variables: {
        sellerId: currentSeller,
        productId: productId,
      },
      skip: !currentSeller || !productId,
    }
  );

  useEffect(() => {
    if (productDetailData) {
      fetchProductInfo();
    }
  }, [productDetailData]);

  const fetchProductInfo = () => {
    setShowSpinner(true);
    try {
      const res = productDetailData?.getProductDetailsById?.data;

      if (res) {
        setFormData({
          ...formData,
          category: res?.productCategoryId,
          subCategory: res?.productSubCategoryId,
        });
      }
    } catch (error) {
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  const handleCountryChange = (e: string) => {
    const selectedCountry = e;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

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
    }, 1200);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);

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
  console.log('rfqDetails', rfqDetails);
  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card_header">
                <Spinner show={showSpinner || invitedListLoading}>
                  <div className="profile_header">
                    <div className="d-flex align-items-center">
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle">
                        Invited RFQ
                      </h5>
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="mt-2">
                      <div className="d-flex justify-content-between align-items-baseline mb-2 mt-4">
                        <h3 className="">RFQ/Product Details</h3>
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
                              <p className="tit-2-a">
                                {rfqDetails?.id ? `${rfqDetails?.id}` : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> Submit Quote by</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {' '}
                                {rfqDetails?.expiryDate
                                  ? formatDate(rfqDetails?.expiryDate)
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
                                {rfqDetails?.integrityTracker === false
                                  ? 'No'
                                  : rfqDetails?.integrityTracker === true
                                    ? 'Yes'
                                    : 'N/A'}
                              </p>
                            </div>
                          </div>
                          {rfqDetails?.isFutureHarvest && (
                            <div className="row">
                              <div className="col-md-6 col-6">
                                <p className="tit-8">Status Type</p>
                              </div>
                              <div className="col-md-6 col-6">
                                <p className="tit-1">
                                  {rfqDetails?.futureHarvestStatus
                                    ? rfqDetails?.futureHarvestStatus
                                    : 'N/A'}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Product Type</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">
                                {rfqDetails?.isFutureHarvest
                                  ? 'Future Listing'
                                  : 'Current Listing'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">RFQ Raised Date</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {' '}
                                {rfqDetails?.createdAt
                                  ? formatDate(rfqDetails?.createdAt)
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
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
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Estimated Price</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.productUnitPrice
                                  ? `$${(
                                    parseFloat(rfqDetails?.productUnitPrice) *
                                    parseInt(rfqDetails?.quantity)
                                  ).toFixed(2)}`
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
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
                          {rfqDetails?.isFutureHarvest && (
                            <div className="row">
                              <div className="col-md-6 col-6">
                                <p className="tit-8">Ready Date Range</p>
                              </div>
                              <div className="col-md-6 col-6">
                                <p className="tit-1">
                                  {
                                    rfqDetails?.futureHarvestDateRange
                                      ? `${moment(rfqDetails?.futureHarvestDateRange?.startDate).format("DD/MM/YYYY")} - ${moment(rfqDetails?.futureHarvestDateRange?.endDate).format("DD/MM/YYYY")}`
                                      : ""
                                  }
                                </p>
                              </div>
                            </div>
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

                      <h3 className="mb-2 mt-4">User Details</h3>
                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Full Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.fullName
                                  ? businessDetails?.fullName
                                  : businessDetails?.name
                                    ? businessDetails?.name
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
                                  ? moment(businessDetails?.createdAt).format(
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

                      <Formik
                        initialValues={formData}
                        enableReinitialize
                        validationSchema={rfqQuoteFormValidation}
                        onSubmit={onSubmit}
                      >
                        {({
                          values,
                          errors,
                          touched,
                          handleChange,
                          handleSubmit,
                        }) => (
                          <form onSubmit={handleSubmit}>
                            <h3 className="mb-2 mt-4">
                              Enter details for Quote
                            </h3>
                            <div className="row">
                              <div className="col-12 col-md-6 col-lg-5 mt-3">
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Product Quote Price ($){' '}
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
                                      Overall Estimated Invoice amount ($){' '}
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
                                      Estimated Preparation Time (Days){' '}
                                      <span className="text-danger">*</span>
                                    </label>
                                    <input
                                      type="number"
                                      id="estimatedPreparationTime"
                                      className="form-control custom-input"
                                      name="estimatedPreparationTime"
                                      value={formData?.estimatedPreparationTime}
                                      min={0}
                                      max={999}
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
                              </div>
                            </div>

                            {/* Pickup Address */}
                            <h5 className="mb-2 mt-4">Pickup Address</h5>
                            <div className="row">
                              <div className="col-12 col-md-6 col-lg-5 mt-3">
                                {/* <AddressUpdater
                                  address1={location.address1}
                                  address2={location.address2}
                                  country={location.country}
                                  state={location.state}
                                  city={location.city}
                                  pincode={location.pincode}
                                /> */}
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
                            <div className="row">
                              <div className="col-12 col-md-12 col-lg-12 mt-3">
                                <div className="row mb-2">
                                  <div className="">
                                    <h5 className="mt-5">
                                      Package dimension/weight{' '}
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
                                                  type="number"
                                                  id="length"
                                                  className="form-control rounded-2"
                                                  placeholder="Length"
                                                  value={
                                                    packageItem.dimension.length
                                                  }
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
                                                  placeholder="Width"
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
                                                  className="form-control me-2 w-50"
                                                  placeholder=""
                                                  min={1}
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
                                            <div className="col-lg-6">
                                              <label
                                                htmlFor="boxes"
                                                className="py-2"
                                              >
                                                No.of Boxes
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
                                                onKeyPress={(e) => {
                                                  if (
                                                    e.key === '.' ||
                                                    e.key === '-'
                                                  ) {
                                                    e.preventDefault();
                                                  }
                                                }}
                                                step="1"
                                                min="1"
                                                onWheel={(e) =>
                                                  e.currentTarget.blur()
                                                }
                                              />
                                            </div>
                                          </div>

                                          {index > 0 && (
                                            <>
                                              <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end">
                                                <img
                                                  src={trash.src}
                                                  onClick={() =>
                                                    removePackage(index)
                                                  }
                                                  className="cursor-pointer"
                                                />
                                              </div>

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
                                            </>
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
                                  </div>
                                  {error && (
                                    <p className="text-danger">{error}</p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Tracker Requirements */}
                            <div className="d-flex flex-column">
                              <div className='d-flex align-items-center gap-1'>
                                <h5 className="mt-1">
                                  Tracker Requirement
                                  {rfqDetails?.integrityTracker && (
                                    <span className="text-danger"> *</span>
                                  )}
                                </h5>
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
                                    value={formData.TrackersRequired}
                                    disabled={true}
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

                                {/* Total Cost $   */}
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
                                Additional Notes{' '}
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
                                Further Negotiation Possible{' '}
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
                                      onChange={handleFurtherNegotiationChange}
                                      className="mx-1"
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
                                      onChange={handleFurtherNegotiationChange}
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

                            <div className="row mt-8 mb-15 submit_quote_btn">
                              <div className="col-12 col-12 p-0">
                                <button
                                  className="btn btn-submit"
                                  disabled={loading}
                                  type="submit"
                                >
                                  {!loading ? (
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
                        )}
                      </Formik>
                    </div>
                  </div>
                  {showBankConfirmation && (
                    <BankConfirmationModal
                      onClose={() => setShoBankConfimation(false)}
                    />
                  )}
                  {open && (
                    <Filters
                      onClose={() => setOpen(false)}
                      content={rfqDetails?.additionalNotes}
                      isParse
                    />
                  )}
                  
                  {/* Stock Warning Modal */}
                  <StockWarningModal
                    show={showStockWarning}
                    message={stockWarningMessage}
                    onCancel={handleStockWarningCancel}
                    onProceed={handleStockWarningProceed}
                    isLoading={loading}
                  />
                </Spinner>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InvitedRfqSumbitQuote;
