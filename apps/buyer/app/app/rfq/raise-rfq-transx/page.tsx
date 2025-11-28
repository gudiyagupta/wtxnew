'use client';
import dynamic from 'next/dynamic';
import { Formik } from 'formik';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect, useRef } from 'react';
import Select from 'react-select';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import trash from '../../../../assets/trash.png';
import DatePicker from 'react-datepicker';
import { useMutation, useQuery } from '@apollo/client';
// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import ToolTip from '../../../../components/tooltip';
import datepickerImage from '../../../../assets/datepicker.png';
import { RAISE_RFQ_TRANSX } from '../../../../graphql/mutation';
import {
  GET_ORDERS,
  GET_PROFILE_INFO,
  GET_RFQ_TRANSX_DETAIL,
} from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import ViewRaiseRFQ from '../raise-rfq-shipment/[id]';
import SellerShipmentDetail from 'apps/buyer/components/sellerShip/SellerShipDetail';
import { COUNTRIES_STATES_API } from 'apps/buyer/constants/env';
import goXRfqValidation from 'apps/buyer/validations/goXRfqValidation';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQGOX_RAISEDGOXRFQ } from 'apps/buyer/constants/mix_panel_constant';
import { getKycStatus } from 'apps/buyer/utils/functions';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import Tooltip from 'apps/buyer/components/tooltip/DynamicTooltip';
import RecommendedDimensions from 'apps/buyer/components/RecommendedDimensions';
import Cookies from 'js-cookie';

const DynamicBundledEditor = dynamic(
  () => import('../../../../components/text-editor/variant'),
  {
    ssr: false,
  }
);
interface DeliveryAddress {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
}

interface PackageDimesions {
  boxCount: number | null;
  height: number | null;
  length: number | null;
  weight: number | null;
  width: number | null;
  measurementUnit: string | null;
  unit: string | null;
}

interface DeliveryData {
  deliveryAddress: DeliveryAddress;
  PackageDimesions: PackageDimesions;
}

const RaiseRFQ = () => {
  const router = useRouter();
  const [createTransxRFQ] = useMutation(RAISE_RFQ_TRANSX);
  const [isLoading, setIsLoading] = useState<any>(false);
  const [files, setFiles] = useState<any>([]);
  const [buyerId, setBuyerId] = useState('');
  const [UserId, SetUserId] = useState('');
  const [poSelectionType, setPoSelectionType] = useState('Seller');
  const [openTracker, setOpenTracker] = useState(false);
  const [SellerStatus, setSellerStatus] = useState('');
  const [sellerQuantity, setSellerQuantity] = useState('');
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [sellerUnit, setSellerUnit] = useState('');
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
    // orderStatus: 'OPEN',
    poType: 'Ppd',
    searchForPPdOrder: true,
  });
  const [SellerOrderFIlter, SetSellerOrderFilter] = useState<any>({
    asc: false,
    searchForSellerOrders: true,
  });
  const [edit, setEdit] = useState<boolean>(false);
  const inputRef = useRef<any>(null);
  const [countries, setCountries] = useState<
    { name: string; states: string[] }[]
  >([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [Notes, setNotes] = useState('');
  const searchParams = useSearchParams();
  const Id = searchParams.get('id');
  const { loading: detailsLoader, data } = useQuery(GET_RFQ_TRANSX_DETAIL, {
    variables: {
      input: {
        rfqId: Id,
      },
    },
    skip: !Id, // Skip the query if Id is not present
  });
  const TransX_rfq_detail = data?.getTransxRFQDetails?.data;
  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
    setBuyerId(userID);
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
  });
  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
    getBuyerID();
  }, []);
  useEffect(() => {
    if (buyerData && getKycStatus(buyerData.kyc)) {
      setShowAddressPopup(true);
    }
  }, [buyerData]);
  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    SetOrderFilter({ ...orderFIlter, buyerId: userid });
    SetSellerOrderFilter({ ...SellerOrderFIlter, buyerId: userid });
    SetUserId(userid);
  }, []);
  const { data: OrderList } = useQuery(GET_ORDERS, {
    variables: {
      input: poSelectionType === 'Seller' ? SellerOrderFIlter : orderFIlter,
    },
    skip: !UserId,
  });
  const OrderListData = OrderList?.searchOrders?.items;

  const [deliveryData, setDeliveryData] = useState<DeliveryData[]>([
    {
      deliveryAddress: {
        addressLine1: null,
        addressLine2: null,
        city: null,
        state: null,
        country: null,
        zipCode: null,
      },
      PackageDimesions: {
        boxCount: null,
        height: null,
        length: null,
        weight: null,
        width: null,
        measurementUnit: null,
        unit: null,
      },
    },
  ]);

  const [initialValues, setInitialValues] = useState({
    poSelectionType,
    exceptedAmount: '',
    PoId: '',
    attachments: files,
    estimateTime: '',
    expiryDate: '',
    productName: '',
    integrity_tracker: 'Yes',
    transportedBy: '',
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
  useEffect(() => {
    // Fetch countries and their states from an API
    const fetchCountries = async () => {
      try {
        const response = await fetch(COUNTRIES_STATES_API as string);
        const data = await response.json();
        setCountries(data.data);
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    };

    fetchCountries();
  }, []);

  const handleAddressChange = (
    index: number,
    field: keyof DeliveryAddress,
    value: string | null
  ) => {
    const updatedData = [...deliveryData];
    updatedData[index].deliveryAddress[field] = value;
    setDeliveryData(updatedData);
  };

  const handleDimensionChange = (
    index: number,
    field: keyof PackageDimesions,
    value: any | null
  ) => {
    const updatedData = [...deliveryData];
    // @ts-ignore
    updatedData[index].PackageDimesions[field] = value;
    setDeliveryData(updatedData);
  };

  const addDeliveryData = () => {
    setDeliveryData((prevState) => [
      ...prevState,
      {
        deliveryAddress: {
          addressLine1: null,
          addressLine2: null,
          city: null,
          state: null,
          country: null,
          zipCode: null,
        },
        PackageDimesions: {
          boxCount: null,
          height: null,
          length: null,
          weight: null,
          width: null,
          measurementUnit: null,
          unit: null,
        },
      },
    ]);
  };

  const removeDeliveryData = (index: number) => {
    setDeliveryData((prevState) => prevState.filter((_, i) => i !== index));
  };

  const handleCountryChange = (index: number, value: string | null) => {
    const updatedData = [...deliveryData];
    const selectedCountryData = countries?.find(
      (country) => country.name === value
    );

    updatedData[index].deliveryAddress.country = value;
    updatedData[index].deliveryAddress.state = null; // Reset state and city
    updatedData[index].deliveryAddress.city = null;
    // @ts-ignore
    setSelectedStates(selectedCountryData ? selectedCountryData.states : []);
    setDeliveryData(updatedData);
  };

  const handleStateChange = (index: number, value: string | null) => {
    const updatedData = [...deliveryData];
    updatedData[index].deliveryAddress.state = value;
    updatedData[index].deliveryAddress.city = null; // Reset city when state changes
    setDeliveryData(updatedData);

    if (value && updatedData[index]?.deliveryAddress?.country) {
      getCities(value, updatedData[index].deliveryAddress.country); // Fetch cities based on selected state
    }
  };

  const getCities = async (state: string, country: any) => {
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

  const initializeAutocomplete = (index: number) => {
    const autocomplete = new google.maps.places.Autocomplete(
      document.getElementById(`addressLine1-${index}`) as HTMLInputElement
    );

    google.maps.event.addListener(autocomplete, 'place_changed', async () => {
      const place = autocomplete.getPlace();
      if (!place.address_components) return;

      const addressComponents: any = {
        country: '',
        state: '',
        city: '',
        zipCode: '',
      };

      const newAdd: string[] = [];
      const newAdd1: string[] = [];

      for (const component of place.address_components) {
        const componentType = component.types[0];
        if (componentType === 'country') {
          addressComponents.country = component.long_name;
        } else if (componentType === 'administrative_area_level_1') {
          addressComponents.state = component.long_name;
        } else if (
          componentType === 'locality' ||
          componentType === 'sublocality'
        ) {
          addressComponents.city = component.long_name;
        } else if (componentType === 'postal_code') {
          addressComponents.zipCode = component.long_name;
        } else {
          // Handle address lines for detailed address input
          if (
            ['street_number', 'route', 'neighborhood', 'premise'].includes(
              componentType
            )
          ) {
            newAdd.push(component.long_name);
          } else if (
            ['subpremise', 'intersection', 'landmark', 'sublocality'].includes(
              componentType
            )
          ) {
            newAdd1.push(component.long_name);
          }
        }
      }

      // Update delivery data with fetched address components
      setDeliveryData((prevValues) => {
        const updatedData = [...prevValues];
        updatedData[index].deliveryAddress.country = addressComponents.country;
        // @ts-ignore
        updatedData[index].deliveryAddress.addressLine1 =
          newAdd.length > 0 ? newAdd.join(' ') : place.formatted_address;
        updatedData[index].deliveryAddress.addressLine2 = newAdd1.join(' ');
        updatedData[index].deliveryAddress.state = addressComponents.state;
        updatedData[index].deliveryAddress.city = addressComponents.city;
        updatedData[index].deliveryAddress.zipCode = addressComponents.zipCode;
        return updatedData;
      });
      setInitialValues((prev: any) => ({
        ...prev,
        attachments: files,
      }));

      // Update states and cities based on the fetched country and state
      handleCountryChange(index, addressComponents.country);
      handleStateChange(index, addressComponents.state);
    });
  };

  // Handle dimensions change with type-safe parameters

  useEffect(() => {
    if (Id && TransX_rfq_detail?.productName) {
      setInitialValues((prev) => ({
        ...prev,
        productName: TransX_rfq_detail?.productName || '',
        expiryDate: TransX_rfq_detail?.expiryDate || '',
        estimateTime: TransX_rfq_detail?.estimateTime || '',
        attachments: TransX_rfq_detail?.attachments || [],
        exceptedAmount: TransX_rfq_detail?.exceptedAmount || '',
        transportedBy: TransX_rfq_detail?.transportedBy || '',
        PoId: TransX_rfq_detail?.ppdPoId || '',
        integrity_tracker: TransX_rfq_detail?.integrityTracker ? 'Yes' : 'No',
        addressLine1: TransX_rfq_detail?.pickupAddress?.addressLine1,
        addressLine2: TransX_rfq_detail?.pickupAddress?.addressLine2,
        country: TransX_rfq_detail?.pickupAddress?.country,
        state: TransX_rfq_detail?.pickupAddress?.state,
        zipCode: TransX_rfq_detail?.pickupAddress?.zipCode,
        city: TransX_rfq_detail?.pickupAddress?.city,
        deliveryAddress: {
          addressLine1: TransX_rfq_detail?.deliveryAddress?.addressLine1,
          addressLine2: TransX_rfq_detail?.deliveryAddress?.addressLine2,
          country: TransX_rfq_detail?.deliveryAddress?.country,
          state: TransX_rfq_detail?.deliveryAddress?.state,
          zipCode: TransX_rfq_detail?.deliveryAddress?.zipCode,
          city: TransX_rfq_detail?.deliveryAddress?.city,
        },
      }));
      setPoSelectionType(TransX_rfq_detail?.isBST ? 'Seller' : 'Ppd');
      const formattedData = TransX_rfq_detail?.deliveryData?.map(
        (item: any, index: number) => ({
          id: index + 1,
          deliveryAddress: {
            addressLine1: item.deliveryAddress?.addressLine1 || null,
            addressLine2: item.deliveryAddress?.addressLine2 || null,
            city: item.deliveryAddress?.city || null,
            state: item.deliveryAddress?.state || null,
            country: item.deliveryAddress?.country || null,
            zipCode: item.deliveryAddress?.zipCode || null,
          },
          PackageDimesions: {
            boxCount: item.PackageDimesions?.boxCount || null,
            height: item.PackageDimesions?.height || null,
            length: item.PackageDimesions?.length || null,
            weight: item.PackageDimesions?.weight || null,
            width: item.PackageDimesions?.width || null,
            measurementUnit: item.PackageDimesions?.measurementUnit || null,
            unit: item.PackageDimesions?.unit || null,
          },
        })
      );
      setDeliveryData(formattedData);
      TransX_rfq_detail?.deliveryData?.forEach((item: any) => {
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

      setNotes(TransX_rfq_detail?.additionalNotes);
      setEdit(true);
    }
  }, [TransX_rfq_detail, Id]);

  // Create Raise Rfq PPD api call
  const handleSubmit = async (values: any) => {
    if (getKycStatus(buyerData?.kyc)) {
      setShowAddressPopup(true);
      return;
    }
    setLoading(true);
    const isAtLeastOneCompleteDeliveryObject = (
      data: DeliveryData[]
    ): boolean => {
      return data.some((entry) => {
        const { deliveryAddress, PackageDimesions } = entry;

        // Destructure and exclude addressLine2
        const { addressLine1, city, state, country, zipCode } =
          deliveryAddress || {};

        const {
          boxCount,
          height,
          length,
          weight,
          width,
          measurementUnit,
          unit,
        } = PackageDimesions || {};

        const requiredFields = [
          addressLine1,
          city,
          state,
          country,
          zipCode,
          boxCount,
          height,
          length,
          weight,
          width,
          measurementUnit,
          unit,
        ];

        // Check that all required fields are non-null, non-undefined, and non-empty string
        return requiredFields.every(
          (field) => field !== null && field !== undefined && field !== ''
        );
      });
    };
    if (
      !isAtLeastOneCompleteDeliveryObject(deliveryData) &&
      poSelectionType === 'Ppd'
    ) {
      toast.error(
        'Please fill at least one field in Delivery Address or Package Dimensions.'
      );
      setLoading(false);
      return;
    }
    const {
      expiryDate,
      estimateTime,
      exceptedAmount,
      transportedBy,
      PoId,
      productName,
      addressLine1,
      addressLine2,
      country,
      state,
      zipCode,
      city,
      deliveryAddress,
    } = values;
    const pickUpDta = {
      addressLine1: addressLine1,
      addressLine2: addressLine2,
      city: city,
      state: state,
      country: country,
      zipCode: zipCode,
    };
    const Ppdbody = {
      additionalNotes: Notes,
      attachments: files,
      estimateTime: estimateTime,
      exceptedAmount: exceptedAmount,
      expiryDate: expiryDate,
      productName: productName,
      transportedBy: transportedBy,
      ppdPoId: PoId,
      deliveryData: deliveryData,
      integrityTracker: false,
    };
    const Sellerbody = {
      additionalNotes: Notes,
      attachments: files,
      estimateTime: estimateTime,
      exceptedAmount: exceptedAmount,
      expiryDate: expiryDate,
      productName: productName,
      transportedBy: transportedBy,
      ppdPoId: PoId,
      deliveryAddress: deliveryAddress,
      pickupAddress: pickUpDta,
      integrityTracker: false,
    };
    try {
      const { data } = await createTransxRFQ({
        variables: {
          input: poSelectionType === 'Seller' ? Sellerbody : Ppdbody,
        },
      });
      trackMixpanelEvent(BUYER_RFQGOX_RAISEDGOXRFQ, {
        status: data?.createTransxRFQ?.success,
      });
      if (data?.createTransxRFQ?.success) {
        toast.success(data?.createTransxRFQ?.message);
        window.location.href = '/app/rfq';
      } else {
        if (!data?.createTransxRFQ?.success) {
          toast.error(data?.createTransxRFQ?.message);
        }
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const maxFiles = 6;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('The selected file is empty. Please upload a valid file.');
        return;
      }

      if (file.size > maxFileSize) {
        toast.error(
          'One or more files exceed the 10 MB size limit. Please upload smaller files.'
        );
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error(
          'Unsupported file type detected. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.'
        );
        return;
      }

      if (values.attachments.length >= maxFiles) {
        toast.error('You can upload a maximum of 6 files.');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);

        const fileExt = file.name.split('.').pop();
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newAttachments = structuredClone(values?.attachments || []);
        const newFile: any = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        newAttachments.push(newFile);
        setFiles(newAttachments);
        setFieldValue('attachments', newAttachments);
        toast.success('Uploaded');
      } catch (error) {
        toast.error(
          'File upload failed. Please check your file format and size, then try again.'
        );
      } finally {
        setIsLoading(false);
        toast.dismiss(toastId);
      }
    }
  };

  const poOptions = OrderListData?.map((order: any) => ({
    value: order.id,
    label: `${order?.item?.name || order?.productName || 'Unnamed'} - ${
      order.id
    }`,
    data: order,
  }));

  return (
    <Spinner show={detailsLoader}>
      <div className="table-tabs rounded rf-det-container position-relative mt-10 mt-md-2">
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
            <h5 className="back-button m-0">GoX Request for Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={goXRfqValidation(poSelectionType)}
          onSubmit={(values) => {
            handleSubmit(values);
            // routerr.push('/app/rfq');
          }}
          // validationSchema={raiseRfqValidation}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
          }: /* and other goodies */
          any) => (
            <>
              <form onSubmit={handleSubmit} className="p-2">
                <div className="container m-0 p-0">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-6">
                      <div className="row">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Raise GoX Request for Direct GoX Delivery (Without
                            processing)
                          </span>
                        </label>
                        <div className="mb-3">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              value={poSelectionType}
                              checked={poSelectionType === 'Seller'}
                              id="inlineRadio1"
                              onChange={(e) => {
                                setPoSelectionType('Seller');
                                setInitialValues((prev: any) => ({
                                  ...prev,
                                  PoId: '',
                                  productName: '', // Update productName if order is found
                                }));
                                setSellerStatus('');
                                setSellerQuantity('');
                                setSellerUnit('');
                              }}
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
                              value={poSelectionType}
                              checked={poSelectionType === 'Ppd'}
                              id="inlineRadio1"
                              onChange={(e) => {
                                setPoSelectionType('Ppd');
                                setInitialValues((prev: any) => ({
                                  ...prev,
                                  PoId: '',
                                  productName: '', // Update productName if order is found
                                }));
                                setSellerStatus('');
                                setSellerQuantity('');
                                setSellerUnit('');
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              No
                            </label>
                          </div>
                        </div>
                        <div className="col-12">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">Select PO</span>
                            <span className="form-label-required">*</span>
                          </label>
                          {poSelectionType === 'Ppd' ? <></> : <></>}
                          <Select
                            name="PoId"
                            classNamePrefix="react-select"
                            options={poOptions}
                            isSearchable
                            value={
                              poOptions?.find(
                                (option: any) => option.value === values.PoId
                              ) || null
                            }
                            onChange={(selectedOption: any) => {
                              const selectedOrder = selectedOption?.data;

                              setInitialValues((prev: any) => ({
                                ...prev,
                                PoId: selectedOrder?.id,
                                productName:
                                  selectedOrder?.item?.name ||
                                  selectedOrder?.productName,
                                addressLine1:
                                  selectedOrder?.orderStatus === 'DELIVERED'
                                    ? selectedOrder?.deliveryAddress
                                        ?.addressLine1
                                    : selectedOrder?.pickupAddress
                                        ?.addressLine1,
                                addressLine2:
                                  selectedOrder?.orderStatus === 'DELIVERED'
                                    ? selectedOrder?.deliveryAddress
                                        ?.addressLine2
                                    : selectedOrder?.pickupAddress
                                        ?.addressLine2,
                                country:
                                  selectedOrder?.orderStatus === 'DELIVERED'
                                    ? selectedOrder?.deliveryAddress?.country
                                    : selectedOrder?.pickupAddress?.country,
                                city:
                                  selectedOrder?.orderStatus === 'DELIVERED'
                                    ? selectedOrder?.deliveryAddress?.city
                                    : selectedOrder?.pickupAddress?.city,
                                state:
                                  selectedOrder?.orderStatus === 'DELIVERED'
                                    ? selectedOrder?.deliveryAddress?.state
                                    : selectedOrder?.pickupAddress?.state,
                                zipCode:
                                  selectedOrder?.orderStatus === 'DELIVERED'
                                    ? selectedOrder?.deliveryAddress?.zipCode
                                    : selectedOrder?.pickupAddress?.zipCode,
                                deliveryAddress: selectedOrder?.orderStatus === 'DELIVERED'
                                  ? {
                                      addressLine1: '',
                                      addressLine2: '',
                                      country: '',
                                      state: '',
                                      zipCode: '',
                                      city: '',
                                    }
                                  : {
                                      addressLine1:
                                        selectedOrder?.deliveryAddress
                                          ?.addressLine1 || '',
                                      addressLine2:
                                        selectedOrder?.deliveryAddress
                                          ?.addressLine2 || '',
                                      country:
                                        selectedOrder?.deliveryAddress?.country ||
                                        '',
                                      state:
                                        selectedOrder?.deliveryAddress?.state || '',
                                      zipCode:
                                        selectedOrder?.deliveryAddress?.zipCode ||
                                        '',
                                      city:
                                        selectedOrder?.deliveryAddress?.city || '',
                                    },
                              }));

                              setSellerStatus(selectedOrder?.orderStatus);
                              setSellerQuantity(selectedOrder?.item?.quantity);
                              setSellerUnit(selectedOrder?.item?.unit);
                            }}
                            isDisabled={edit}
                          />

                          {errors.PoId && touched.PoId && errors.PoId && (
                            <p className="text-danger">{errors?.PoId}</p>
                          )}
                        </div>
                        <div className="col-6 mt-2">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Product Name
                            </span>
                            <span className="form-label-required">*</span>
                          </label>
                          <input
                            type="text"
                            id="productName"
                            className="form-control"
                            name="productName"
                            value={values.productName}
                            disabled
                          />
                          {errors.productName &&
                            touched.productName &&
                            errors.productName && (
                              <p className="text-danger">
                                {errors?.productName}
                              </p>
                            )}
                        </div>
                        {poSelectionType === 'Seller' && SellerStatus && (
                          <div className="col-6 mt-2">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom">
                                Quantity
                              </span>
                            </label>
                            <input
                              type="text"
                              id="productName"
                              className="form-control"
                              name="productName"
                              value={`${sellerQuantity} ${sellerUnit}`}
                              disabled
                            />
                          </div>
                        )}

                        {poSelectionType === 'Seller' && SellerStatus && (
                          <div className="col-6 mt-2">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom">
                                Order Status
                              </span>
                            </label>
                            <input
                              type="text"
                              id="productName"
                              className="form-control"
                              name="productName"
                              value={SellerStatus}
                              disabled
                            />
                          </div>
                        )}
                        <div className="col-6 mt-2">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Transportation
                            </span>
                            <span className="form-label-required">*</span>
                          </label>

                          <select
                            className="form-control"
                            name="transportedBy"
                            onChange={(e) => {
                              setInitialValues((prev: any) => ({
                                ...prev,
                                transportedBy: e.target.value,
                              }));
                            }}
                            value={values.transportedBy}
                            disabled={edit}
                          >
                            <option value="">Select </option>
                            <option value="Air">Air</option>
                            <option value="Sea">Sea</option>
                            <option value="Road">Road</option>
                            <option value="Rail">Rail</option>
                          </select>
                          {errors.transportedBy &&
                            touched.transportedBy &&
                            errors.transportedBy && (
                              <p className="text-danger">
                                {errors?.transportedBy}
                              </p>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-3 mt-2 add-raise-details">
                  <div className="d-flex align-items-center">
                    <label
                      htmlFor="textarea-input"
                      className="form-big-label me-2"
                    >
                      Additional notes
                    </label>
                    <ToolTip text="aaa">
                      <div>
                        <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span>
                        <ul>
                          <li>
                            <span className="form-label-custom me-2">
                              Packaging Requirements Size (in terms of shape
                              dimensions) Count (how many packs required)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              Upload Required Assets (logos, designs etc)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              How many packs/boxes to be delivered to which
                              location (important!)
                            </span>
                          </li>
                        </ul>
                      </div>
                    </ToolTip>
                  </div>

                  <div className="mt-0">
                    <DynamicBundledEditor
                      defaultContent={TransX_rfq_detail?.additionalNotes}
                      setFieldValue={setFieldValue}
                      setNotes={setNotes}
                    />
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Attachments
                    </label>
                    <p className="text-danger font-size-14">
                      Max file size: 10 MB. Types supported: .jpg, .jpeg, .png,
                      .pdf, .mp4. Maximum of 6 files can be uploaded.
                    </p>
                    <label
                      htmlFor={'idx_reg'}
                      // style={{ cursor: 'pointer' }}
                      className="bg-white d-block w-100"
                    ></label>
                    <div>
                      <input
                        id={'idx_reg'}
                        type="file"
                        disabled={isLoading || edit}
                        style={{ display: 'none' }}
                        accept=".png, .jpeg, .pdf, .jpg, .mp4 "
                        onChange={(e) =>
                          handleUploadDocx(e, values, setFieldValue)
                        }
                      />
                      <>
                        <label
                          htmlFor={'idx_reg'}
                          style={{
                            height: 60,
                            width: 60,
                            borderRadius: '50%',
                            boxShadow: '0px 4px 4px 0px #00000012',
                            border: '1px solid #00000012',
                            cursor: 'pointer',
                          }}
                          className="bg-white d-flex justify-content-center align-items-center"
                        >
                          <strong>
                            <i className="fs-5 bi bi-upload" />{' '}
                          </strong>
                        </label>
                        <label className="bg-white d-block">
                          <p className="upload-text ms-2">Upload</p>
                        </label>
                      </>
                      <div className="d-flex flex-row gap-4 cursor-pointer flex-wrap">
                        {files?.map((media: any, i: any) => (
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
                                <i
                                  className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );

                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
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
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {poSelectionType === 'Seller' && (
                  <SellerShipmentDetail
                    values={values}
                    errors={errors}
                    touched={touched}
                    handleChange={handleChange}
                    setFieldValue={setFieldValue}
                    handleBlur={handleBlur}
                    setInitialValues={setInitialValues}
                    SellerStatus={SellerStatus}
                    initialValue={initialValues}
                    files={files}
                    ID={Id}
                  />
                )}
                {poSelectionType === 'Ppd' && (
                  <div className="row">
                    <div className="col-12 col-md-12 col-lg-12 mt-3">
                      <div className="row mb-2">
                        <div className="">
                          <h5 className="mt-5">
                            Delivery Data<span className="text-danger">*</span>
                          </h5>
                          <div>
                            {deliveryData?.map((data, index) => (
                              <div key={index}>
                                {/* Delivery Address Inputs */}
                                <div className="mb-3 ">
                                  <input
                                    type="text"
                                    className="form-control custom-input-1"
                                    // style={{ width: '300px' }}
                                    disabled={edit}
                                    id={`addressLine1-${index}`} // Unique ID for each input field
                                    placeholder="Address Line 1"
                                    value={
                                      data.deliveryAddress.addressLine1 || ''
                                    }
                                    onChange={(e) =>
                                      handleAddressChange(
                                        index,
                                        'addressLine1',
                                        e.target.value
                                      )
                                    }
                                    onFocus={() =>
                                      initializeAutocomplete(index)
                                    } // Initialize autocomplete on focus
                                  />
                                </div>
                                <div className="mb-3 custom-select-dropdown">
                                  <input
                                    type="text"
                                    className="form-control custom-input-1"
                                    disabled={edit}
                                    placeholder="Address Line 2"
                                    value={
                                      data.deliveryAddress.addressLine2 || ''
                                    }
                                    onChange={(e) =>
                                      handleAddressChange(
                                        index,
                                        'addressLine2',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div className="mb-3 custom-select-dropdown">
                                  <select
                                    className="form-control custom-input-1"
                                    disabled={edit}
                                    value={data.deliveryAddress.country || ''}
                                    onChange={(e) =>
                                      handleCountryChange(index, e.target.value)
                                    }
                                  >
                                    <option value="">Select Country</option>
                                    {countries?.map((country, idx) => (
                                      <option key={idx} value={country.name}>
                                        {country.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {/* State Dropdown */}
                                <div className="mb-3 custom-select-dropdown">
                                  <select
                                    className="form-control custom-input-1"
                                    disabled={edit}
                                    value={data.deliveryAddress.state || ''}
                                    onChange={(e) =>
                                      handleStateChange(index, e.target.value)
                                    }
                                  >
                                    <option value="">Select State</option>
                                    {selectedStates?.map((state: any, idx) => (
                                      <option key={idx} value={state?.name}>
                                        {state?.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {/* City Dropdown */}
                                <div className="mb-3">
                                  <select
                                    className="form-control custom-input-1"
                                    disabled={edit}
                                    value={data.deliveryAddress.city || ''}
                                    onChange={(e) =>
                                      handleAddressChange(
                                        index,
                                        'city',
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option value="">Select City</option>
                                    {selectedCities?.map((city: any, idx) => (
                                      <option key={idx} value={city}>
                                        {city}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {/* Zip Code Input */}
                                <div className="mb-3">
                                  <input
                                    type="text"
                                    className="form-control custom-input-1"
                                    disabled={edit}
                                    placeholder="Zip Code"
                                    value={data.deliveryAddress.zipCode || ''}
                                    onChange={(e) =>
                                      handleAddressChange(
                                        index,
                                        'zipCode',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                {/* Package Dimensions Inputs */}

                                <div className="row align-items-center mb-3 dimensions_section position-relative">
                                  <div className="col-md-6">
                                    <label htmlFor="dimension" className="py-2">
                                      Dimension (L x W x H Per Box)
                                      <Tooltip>
                                        <RecommendedDimensions />
                                      </Tooltip>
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
                                          min={1}
                                          step={1}
                                          disabled={edit}
                                          value={
                                            data.PackageDimesions.length || ''
                                          }
                                          onChange={(e) =>
                                            handleDimensionChange(
                                              index,
                                              'length',
                                              parseFloat(e.target.value)
                                            )
                                          }
                                        />
                                      </div>
                                      <div className="d-flex align-items-center input-group me-1">
                                        <label htmlFor="width" className="me-2">
                                          Width
                                        </label>
                                        <input
                                          type="number"
                                          id="width"
                                          className="form-control"
                                          placeholder="Width"
                                          min={1}
                                          step={1}
                                          disabled={edit}
                                          value={
                                            data.PackageDimesions.width || ''
                                          }
                                          onChange={(e) =>
                                            handleDimensionChange(
                                              index,
                                              'width',
                                              parseFloat(e.target.value)
                                            )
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
                                          min={1}
                                          step={1}
                                          disabled={edit}
                                          value={
                                            data.PackageDimesions.height || ''
                                          }
                                          onChange={(e) =>
                                            handleDimensionChange(
                                              index,
                                              'height',
                                              parseFloat(e.target.value)
                                            )
                                          }
                                        />
                                      </div>
                                      <select
                                        className="input-group-text dropdown_small_screen"
                                        id="measurementUnit"
                                        value={
                                          data.PackageDimesions
                                            .measurementUnit || ''
                                        }
                                        onChange={(e) =>
                                          handleDimensionChange(
                                            index,
                                            'measurementUnit',
                                            e.target.value
                                          )
                                        }
                                        disabled={edit}
                                      >
                                        <option value="">Select</option>
                                        <option value="centimeter">CM</option>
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
                                          disabled={edit}
                                          className="form-control me-2 w-50"
                                          placeholder=""
                                          min={1}
                                          step={1}
                                          value={
                                            data.PackageDimesions.weight || ''
                                          }
                                          onChange={(e) =>
                                            handleDimensionChange(
                                              index,
                                              'weight',
                                              parseFloat(e.target.value)
                                            )
                                          }
                                        />
                                        <select
                                          className="input-group-text dropdown_small_screen"
                                          id="unit"
                                          value={
                                            data.PackageDimesions.unit || ''
                                          }
                                          onChange={(e) =>
                                            handleDimensionChange(
                                              index,
                                              'unit',
                                              e.target.value
                                            )
                                          }
                                        >
                                          <option value="">Select</option>
                                          <option value="ounce">OUNCE</option>
                                          <option value="pound">POUND</option>
                                          <option value="gram">GRAM</option>
                                          <option value="kilogram">KG</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div className="col-lg-6">
                                      <label htmlFor="boxes" className="py-2">
                                        Number of Boxes
                                      </label>
                                      <input
                                        type="number"
                                        id="boxes"
                                        className="form-control"
                                        disabled={edit}
                                        min={1}
                                        step={1}
                                        value={
                                          data.PackageDimesions.boxCount || ''
                                        }
                                        onChange={(e) =>
                                          handleDimensionChange(
                                            index,
                                            'boxCount',
                                            parseFloat(e.target.value)
                                          )
                                        }
                                      />
                                    </div>
                                    {!edit && (
                                      <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                        <img
                                          src={trash.src}
                                          alt="del icon"
                                          onClick={() =>
                                            removeDeliveryData(index)
                                          }
                                          className="cursor-pointer mt-3 ml-7"
                                        />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {!edit && (
                              <div
                                className="col-3 d-flex jus my-4 tit-11 cursor-pointer package_container"
                                onClick={addDeliveryData}
                              >
                                <i className="bi bi-plus mx-2 add_package_icon"></i>
                                <p className="mb-0 mt-1"> Add Delivery Data</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div className="container m-0 p-0 mt-2">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Price ($){' '}
                            <span className="form-label-required">*</span>
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="number"
                          id="expected_price"
                          className="form-control "
                          name="exceptedAmount"
                          disabled={edit}
                          // onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.exceptedAmount}
                          onChange={(e) => {
                            let inputValue = e.target.value;
                            // Remove any non-numeric characters except period
                            inputValue = inputValue.replace(/[^0-9.]/g, '');
                            // Check if there is more than one decimal point
                            const decimalCount =
                              inputValue.split('.').length - 1;
                            if (decimalCount <= 1) {
                              // Check if there are more than two digits after the decimal point
                              const decimalIndex = inputValue.indexOf('.');
                              if (
                                decimalIndex !== -1 &&
                                inputValue.substring(decimalIndex + 1).length >
                                  2
                              ) {
                                // If there are more than two digits, truncate the input
                                inputValue = inputValue.substring(
                                  0,
                                  decimalIndex + 3
                                );
                              }
                              setInitialValues((prev: any) => ({
                                ...prev,
                                attachments: files,
                                exceptedAmount: inputValue,
                              }));
                            }
                          }}
                        />
                        {errors.exceptedAmount &&
                          touched.exceptedAmount &&
                          errors.exceptedAmount && (
                            <p className="text-danger">
                              {errors?.exceptedAmount}
                            </p>
                          )}
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Delivery Time (Days)
                            <span className="form-label-required">*</span>
                          </span>
                        </label>
                        <input
                          type="number"
                          id="expected_delivery_time"
                          className="form-control "
                          name="estimateTime"
                          value={values.estimateTime}
                          disabled={edit}
                          min={0}
                          max={999}
                          step={1}
                          onChange={(e) => {
                            if (e?.target?.value?.length <= 3) {
                              setInitialValues((prev: any) => ({
                                ...prev,
                                attachments: files,
                                estimateTime: Number(e.target.value),
                              }));
                            }
                          }}
                          onKeyDown={(event) => {
                            if (event.key == '.' || event.key === '-') {
                              event.preventDefault();
                            }
                          }}
                          onWheel={(e) => e.currentTarget.blur()}
                        />
                        {errors.estimateTime &&
                          touched.estimateTime &&
                          errors.estimateTime && (
                            <p className="text-danger">
                              {errors?.estimateTime}
                            </p>
                          )}
                      </div>
                      <div className="mb-3 add-vehicle">
                        <label className="form-label" htmlFor="email">
                          <span className="form-label-custom">
                            RFQ Expiry Date
                            <span className="form-label-required">*</span>
                          </span>
                        </label>
                        <div className="w-100">
                          <label className="w-100">
                            <DatePicker
                              showIcon
                              showTimeSelect
                              timeIntervals={15}
                              disabled={edit}
                              minDate={new Date()}
                              timeFormat="HH:mm:ss"
                              autoComplete="off"
                              // minDate=}
                              // filterTime={(time) => {
                              //   const currentDate = new Date();
                              //   const selectedDate = new Date(time);

                              //   // Ensure the selected time is not earlier than the current time if the day matches
                              //   return (
                              //     selectedDate.getTime() >
                              //       currentDate.getTime() ||
                              //     selectedDate.toDateString() !==
                              //       currentDate.toDateString()
                              //   );
                              // }}
                              filterTime={(time) => {
                                const now = new Date();
                                const selectedDate = new Date(time);

                                const isToday =
                                  selectedDate.toDateString() ===
                                  now.toDateString();

                                // If today, allow only future times
                                if (isToday) {
                                  return selectedDate.getTime() > now.getTime();
                                }

                                // If not today, allow all times
                                return true;
                              }}
                              name="expiryDate"
                              dateFormat="MM/dd/yyyy HH:mm"
                              icon={
                                <img
                                  src={datepickerImage.src}
                                  alt="datepicker"
                                  className="cursor-pointer"
                                />
                              }
                              selected={
                                values.expiryDate
                                  ? new Date(values.expiryDate)
                                  : null
                              } // Set selected prop to value in Formik's state
                              // onChange={(date) => {
                              //   setInitialValues((prev: any) => ({
                              //     ...prev,
                              //     expiryDate: date,
                              //   }));
                              //   // setFieldValue('expiryDate', date); // Update Formik's state with selected date
                              // }}
                              onChange={(date: any) => {
                                const now = new Date();

                                const selected = new Date(date);

                                // If selected date is today and time is in the past, adjust to now
                                const isToday =
                                  date.toDateString() === now.toDateString();
                                if (
                                  isToday &&
                                  selected.getTime() <= now.getTime()
                                ) {
                                  date = new Date(now.getTime()); // Or add 5 mins if needed
                                } else if (!isToday) {
                                  // Optional: Reset time to 00:00:00 for future dates
                                  // selected.setHours(0, 0, 0, 0);
                                  date = selected;
                                }

                                setInitialValues((prev: any) => ({
                                  ...prev,
                                  expiryDate: date,
                                }));
                              }}
                            />
                            {errors.expiryDate &&
                              touched.expiryDate &&
                              errors.expiryDate && (
                                <p className="text-danger">
                                  {errors?.expiryDate}
                                </p>
                              )}
                          </label>
                        </div>
                        {/* <label
                          className="form-label-custom mt-1"
                          htmlFor="name"
                        >
                          <div className="d-flex align-items-center">
                            <span className="form-big-label me-2">
                              Integrity Tracker required?
                            </span>
                           
                          </div>
                        </label> */}
                        {/* <div className="mb-3">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="integrity_tracker"
                              value="Yes"
                              disabled={edit}
                              checked={values.integrity_tracker === 'Yes'}
                              id="inlineRadio1"
                              onChange={(e) => {
                                setFieldValue('integrity_tracker', 'Yes');
                                setOpenTracker(false);
                              }}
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
                              name="integrity_tracker"
                              value="No"
                              disabled={edit}
                              id="inlineRadio2"
                              checked={values.integrity_tracker === 'No'}
                              onChange={(e) => {
                                setFieldValue('integrity_tracker', 'No');
                                setOpenTracker(true);
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              No
                            </label>
                          </div>
                        </div> */}
                      </div>

                      <div className="mt-5">
                        <button
                          className={`btn-filled ${edit ? 'cursor-not' : ''}`}
                          type="submit"
                          disabled={loading || edit}
                        >
                          {!loading ? (
                            'Raise RFQ to GoX'
                          ) : (
                            <>
                              <span
                                className="spinner-border spinner-border-sm loader-btn"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span className="sr-only"> Loading...</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
              {openTracker && (
                <IntegrityTracker
                  onClose={() => setOpenTracker(false)}
                  setFieldValue={setFieldValue}
                  setOpenTracker={setOpenTracker}
                />
              )}
              {showAddressPopUp && (
                <AddressModal
                  onClose={() => setShowAddressPopup(false)}
                  buyerData={buyerData}
                />
              )}
            </>
          )}
        </Formik>
      </div>
    </Spinner>
  );
};

export default RaiseRFQ;
