'use client';
import { Formik } from 'formik';
import React, { useEffect, useRef, useState } from 'react';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
// custom
import trash from '../../../../assets/trash.png';
import { DeliveryAddress, DeliveryData, PackageDimesions } from './interface';
import useShipment from './useShipment';
import { Spinner } from '@wtx/shared/ui';
// api
import { GET_ORDERS, GET_RFQ_TRANSX_DETAIL } from 'apps/buyer/graphql/queries';
import { RAISE_RFQ_TRANSX } from 'apps/buyer/graphql/mutation';
import { COUNTRIES_STATES_API } from 'apps/buyer/utils/constant';
import { SAVE_SHIPMENT_API } from 'apps/buyer/graphql/mutation/shipment';
import { GET_SHIPMENT_BY_ID } from 'apps/buyer/graphql/queries/shipment';

// Screen 1
const ShipmentOption = () => {
  const { rfqValidation } = useShipment();
  const router = useRouter();
  const [createTransxRFQ] = useMutation(RAISE_RFQ_TRANSX);
  const [isLoading, setIsLoading] = useState<any>(false);
  const [files, setFiles] = useState<any>([]);
  const [UserId, SetUserId] = useState('');
  const [poSelectionType, setPoSelectionType] = useState('Seller');
  const [preferredLogistic, setPreferredLogistic] = useState<string[]>([]);
  const [openTracker, setOpenTracker] = useState(false);
  const [SellerStatus, setSellerStatus] = useState('');
  const [sellerQuantity, setSellerQuantity] = useState(null);
  const [sellerUnit, setSellerUnit] = useState('');
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
    orderStatus: 'OPEN',
    poType: 'Ppd',
  });
  const [SellerOrderFIlter, SetSellerOrderFilter] = useState<any>({
    asc: false,
    searchForSellerOrders: true,
  });
  const [edit, setEdit] = useState<boolean>(false);
  const [countries, setCountries] = useState<
    { name: string; states: string[] }[]
  >([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [Notes, setNotes] = useState('');
  const searchParams = useSearchParams();
  const Id = searchParams.get('id');

  // api - save shipment
  const [saveShipmentAction, { loading: saveShipmentLoading }] =
    useMutation(SAVE_SHIPMENT_API);


  const { loading: detailsLoader, data } = useQuery(GET_RFQ_TRANSX_DETAIL, {
    variables: {
      input: {
        rfqId: Id,
      },
    },
    skip: !Id, // Skip the query if Id is not present
  });
  const TransX_rfq_detail = data?.getTransxRFQDetails?.data;

  useEffect(() => {
    const userid = window.localStorage.getItem('userId') || '';
    SetOrderFilter({ ...orderFIlter, buyerId: userid });
    SetSellerOrderFilter({ ...SellerOrderFIlter, buyerId: userid });
    SetUserId(userid);
  }, []);

  // api - order list for dropdown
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
    exceptedAmount: '',
    PoId: '',
    // productId: '',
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
        const response = await fetch(COUNTRIES_STATES_API);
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

  // Inside your component
const [getShipmentAction, { loading: getShipmentLoading, data: getShipmentData, error: getShipmentError }] =
useLazyQuery(GET_SHIPMENT_BY_ID, {
  onCompleted: (response:any) => {
    if (response?.getShipment?.success) {
      const shipmentData = response?.getShipment?.data;

      // Populate initialValues
      setInitialValues((prev) => ({
        ...prev,
        productName: shipmentData?.productName,
        expiryDate: shipmentData?.expiryDate,
        estimateTime: shipmentData?.estimateTime,
        exceptedAmount: shipmentData?.exceptedAmount,
        deliveryAddress: shipmentData?.deliveryData?.[0]?.deliveryAddress || prev?.deliveryAddress,
      }));

      // Populate deliveryData
      setDeliveryData(
        shipmentData?.deliveryData?.map((delivery:any) => ({
          deliveryAddress: delivery?.deliveryAddress,
          PackageDimesions: delivery?.PackageDimesions,
        })) || []
      );

      // Populate preferredLogistic
      setPreferredLogistic(() =>
        shipmentData.subOrdersData?.map((subOrder:any) => subOrder.poType) || []
      );
    } else {
      console.error('Failed to fetch shipment data:', response?.getShipment?.message);
    }
  },
});

// Function to fetch shipment data
const fetchShipmentData = (ppdPOId: string | null) => {
if (ppdPOId) {
  getShipmentAction({ variables: { input: { ppdPOId } } });
}
};

// Trigger the query when an order is selected
useEffect(() => {
if (initialValues?.PoId) {
  fetchShipmentData(initialValues?.PoId);
}
}, [initialValues?.PoId]);

  // Create Raise Rfq PPD api call
  const handleSubmit = async (values: any) => {
    setLoading(true);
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
      if (data?.createTransxRFQ?.success) {
        toast.success(data?.createTransxRFQ?.message);
        window.location.href = '/app/rfq';
      } else {
        toast.error(data?.createTransxRFQ?.message);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  // function to handle save shipment
  const handleSaveShipment = async () => {
    const input = {
      // productId: initialValues.PoId,
      productName: initialValues.productName,
      quantity: sellerQuantity || '', 
      // additionalNotes: initialValues.integrity_tracker,
      // estimateTime: initialValues.estimateTime,
      // expiryDate: initialValues.expiryDate,
      ...(poSelectionType === 'Seller'
        ? { sellerPoId: initialValues?.PoId }
        : { ppdPoId: initialValues?.PoId }),
      deliveryData,
    };

    console.log("🚀 ~ handleSaveShipment ~ input:", input)
     try {
      // api call - save shipment
      const { data } = await saveShipmentAction({
        variables: {
          input,
        },
      });
      console.log("🚀 ~ handleSaveShipment ~ response:", data)

      if (data?.saveShipment?.success) {
        toast.success(data?.saveShipment?.message)
        // router.push('/app/rfq/shipment-option/choose-shipment');
      } else {
        toast.error(data?.saveShipment?.message)
        
      }
    } catch (err) {
      console.error("Error saving shipment:", err);
    }
  }

  return (
    <>
      <Spinner show={detailsLoader}>
        <div className="table-tabs rounded rf-det-container position-relative mt-2 p-6 ">
          <div className="d-flex justify-content-between detail-top-box2 ms-2">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-2"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '010101',
                }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0 ">Choose Shipment Option</h5>
            </div>
          </div>
          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={rfqValidation}
            onSubmit={() => {
              handleSaveShipment();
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
            any) => {
              return (
                <>
                  <form onSubmit={handleSubmit} className="p-2">
                    <div className="container m-0 p-0">
                      <div className="row">
                        <div className="col-12 col-lg-8 col-xl-6">
                          <div className="row">
                            {/* Preferred Logistic Options */}
                            <div>
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <span className="form-label-custom fw-medium">
                                  Preferred Logistic Options :
                                </span>
                              </label>
                              <div className="mb-3">
                                {/* FedEx Checkbox */}
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    value="FedEx"
                                    checked={
                                      preferredLogistic &&
                                      preferredLogistic.includes('FedEx')
                                    }
                                    id="checkboxFedEx"
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setPreferredLogistic((prev: any) => [
                                          ...prev,
                                          'FedEx',
                                        ]);
                                      } else {
                                        setPreferredLogistic((prev: any) =>
                                          prev.filter(
                                            (option: any) => option !== 'FedEx'
                                          )
                                        );
                                      }
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="checkboxFedEx"
                                  >
                                    FedEx
                                  </label>
                                </div>

                                {/* DHL Checkbox */}
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    value="DHL"
                                    checked={
                                      preferredLogistic &&
                                      preferredLogistic.includes('DHL')
                                    }
                                    id="checkboxDHL"
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setPreferredLogistic((prev: any) => [
                                          ...prev,
                                          'DHL',
                                        ]);
                                      } else {
                                        setPreferredLogistic((prev: any) =>
                                          prev.filter(
                                            (option: any) => option !== 'DHL'
                                          )
                                        );
                                      }
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="checkboxDHL"
                                  >
                                    DHL
                                  </label>
                                </div>

                                {/* UPS Checkbox */}
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    value="UPS"
                                    checked={
                                      preferredLogistic &&
                                      preferredLogistic.includes('UPS')
                                    }
                                    id="checkboxUPS"
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setPreferredLogistic((prev: any) => [
                                          ...prev,
                                          'UPS',
                                        ]);
                                      } else {
                                        setPreferredLogistic((prev: any) =>
                                          prev.filter(
                                            (option: any) => option !== 'UPS'
                                          )
                                        );
                                      }
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="checkboxUPS"
                                  >
                                    UPS
                                  </label>
                                </div>
                              </div>
                            </div>

                            {/* Choose shipment option for */}
                            <div>
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <span className="form-label-custom fw-medium">
                                  Choose shipment option for :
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
                                        // productId: ''
                                      }));
                                      setSellerStatus('');
                                      setSellerQuantity(null);
                                      setSellerUnit('');
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Seller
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
                                        // productId: ''
                                      }));
                                      setSellerStatus('');
                                      setSellerQuantity(null);
                                      setSellerUnit('');
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    PPD
                                  </label>
                                </div>
                              </div>
                            </div>
                            {/* select PO */}
                            <div className="col-12">
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <span className="form-label-custom">
                                  Select{' '}
                                  {poSelectionType === 'Seller'
                                    ? 'Seller'
                                    : 'PPD'}{' '}
                                  PO
                                </span>
                                <span className="form-label-required">*</span>
                              </label>
                              {poSelectionType === 'Ppd' ? <></> : <></>}
                              <select
                                className="form-control"
                                name="PoId"
                                value={values.PoId}
                                onChange={(e: any) => {
                                  const selectedId = e.target.value;

                                  const selectedOrder = OrderListData?.find(
                                    (order: any) => order?.id === selectedId
                                  );
                                  console.log('selectedOrder', selectedOrder);

                                  setInitialValues((prev: any) => ({
                                    ...prev,
                                    PoId: selectedId,
                                    // productId: '',
                                    productName: selectedOrder?.item?.name
                                      ? selectedOrder?.item?.name
                                      : selectedOrder?.productName,
                                    addressLine1:
                                      selectedOrder?.orderStatus !== 'DELIVERED'
                                        ? selectedOrder?.seller?.address
                                            ?.addressLine1
                                        : '',
                                    addressLine2:
                                      selectedOrder?.orderStatus !== 'DELIVERED'
                                        ? selectedOrder?.seller?.address
                                            ?.addressLine2
                                        : '',
                                    country:
                                      selectedOrder?.orderStatus !== 'DELIVERED'
                                        ? selectedOrder?.seller?.address
                                            ?.country
                                        : '',
                                    city:
                                      selectedOrder?.orderStatus !== 'DELIVERED'
                                        ? selectedOrder?.seller?.address?.city
                                        : '',
                                    state:
                                      selectedOrder?.orderStatus !== 'DELIVERED'
                                        ? selectedOrder?.seller?.address?.state
                                        : '',
                                    zipCode:
                                      selectedOrder?.orderStatus !== 'DELIVERED'
                                        ? selectedOrder?.seller?.address
                                            ?.zipCode
                                        : '',
                                  }));
                                  setSellerStatus(selectedOrder?.orderStatus);
                                  setSellerQuantity(
                                    selectedOrder?.item?.quantity
                                  );
                                  setSellerUnit(selectedOrder?.item?.unit);
                                }}
                                disabled={edit}
                              >
                                <option value="">Select</option>
                                {OrderListData?.map(
                                  (order: any, index: number) => (
                                    <option key={index} value={order.id}>
                                      {order.id}
                                    </option>
                                  )
                                )}
                              </select>
                              {errors.PoId && touched.PoId && errors.PoId && (
                                <p className="text-danger">{errors?.PoId}</p>
                              )}
                            </div>
                            {/*  product details */}
                            {poSelectionType === 'Seller' && SellerStatus && (
                              <div className="col-6 mt-2">
                                <label
                                  className="form-label-custom"
                                  htmlFor="name"
                                >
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
                            )}

                            {poSelectionType === 'Seller' && SellerStatus && (
                              <div className="col-6 mt-2">
                                <label
                                  className="form-label-custom"
                                  htmlFor="name"
                                >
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
                                <label
                                  className="form-label-custom"
                                  htmlFor="name"
                                >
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
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-12 col-md-12 col-lg-12 mt-3">
                        <div className="row mb-2">
                          <div className="">
                            <h5 className="mt-5">Delivery Data</h5>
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
                                        handleCountryChange(
                                          index,
                                          e.target.value
                                        )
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
                                      {selectedStates?.map(
                                        (state: any, idx) => (
                                          <option key={idx} value={state?.name}>
                                            {state?.name}
                                          </option>
                                        )
                                      )}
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
                                          <label
                                            htmlFor="width"
                                            className="me-2"
                                          >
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
                                          # No. of Boxes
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
                                  <p className="mb-0 mt-1">
                                    {' '}
                                    Add Delivery Data
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-5 d-flex justify-content-center">
                      <button
                        className={`btn-filled ${edit ? 'cursor-not' : ''}`}
                        // type="submit"
                        disabled={loading || edit}
                        // onClick={() => {
                        //   console.log("values", initialValues, preferredLogistic, deliveryData)
                        //   // window.location.href = '/shipment';
                        // }}
                      >
                        {!loading ? (
                          'Proceed to shipment Booking'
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
                  </form>
                </>
              );
            }}
          </Formik>
        </div>
      </Spinner>
    </>
  );
};

export default ShipmentOption;
