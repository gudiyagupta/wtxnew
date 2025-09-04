'use client';
import { Formik } from 'formik';
import React, { useEffect, useState } from 'react';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import Select from 'react-select';
// custom
import { DeliveryAddress, DeliveryData, PackageDimesions } from './interface';
import useShipment from './useShipment';
import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';
import DeliveryDataComponent from './confirm-shipment/DeliveryDataComponent';
import PickupAddressComponent from './PickupAddressComponent';
// api
import { GET_ORDERS } from 'apps/buyer/graphql/queries';
import { SAVE_SHIPMENT_API } from 'apps/buyer/graphql/mutation/shipment';
import { GET_SHIPMENT_BY_ID } from 'apps/buyer/graphql/queries/shipment';
import { SET_CHOOSE_SHIPMENT_DATA } from 'apps/buyer/app/(store)/constant';
import { COUNTRIES_STATES_API } from 'apps/buyer/constants/env';
import Cookies from 'js-cookie';

// Screen 1
const ShipmentOption = () => {
  const { rfqValidation, deliveryAddr, pickupAddr } = useShipment();
  const router = useRouter();
  const dispatch = useDispatch();
  const [files, setFiles] = useState<any>([]);
  const [UserId, SetUserId] = useState('');
  const [poSelectionType, setPoSelectionType] = useState('Seller');
  const [preferredLogistic, setPreferredLogistic] = useState<string[]>([]);
  const [SellerStatus, setSellerStatus] = useState('');
  const [sellerQuantity, setSellerQuantity] = useState(null);
  const [sellerUnit, setSellerUnit] = useState('');
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
    orderStatus: 'OPEN',
    poType: 'Ppd',
    searchForPPdOrder: true,
  });
  const [SellerOrderFIlter, SetSellerOrderFilter] = useState<any>({
    asc: false,
    searchForSellerOrders: true,
  });

  const [dropdownStates, setDropdownStates] = useState<{
    [key: number]: string[];
  }>({});
  const [dropdownCities, setDropdownCities] = useState<{
    [key: number]: string[];
  }>({});

  const [countries, setCountries] = useState<
    { name: string; states: string[] }[]
  >([]);
  const [pickupCities, setPickupCities] = useState<any>([]);

  const searchParams = useSearchParams();
  const Id = searchParams.get('id');

  // api - save shipment
  const [saveShipmentAction, { loading: saveShipmentLoading }] =
    useMutation(SAVE_SHIPMENT_API);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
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
  const [deliveryData, setDeliveryData] =
    useState<DeliveryData[]>(deliveryAddr);

  const [pickupData, setPickupData] = useState<DeliveryAddress>(pickupAddr);

  const [initialValues, setInitialValues] = useState({
    exceptedAmount: '',
    PoId: '',
    createdAt: '',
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
        const response = await fetch(COUNTRIES_STATES_API as string);
        const data = await response.json();

        setCountries(data?.data);
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    };

    fetchCountries();
  }, []);

  // handle address line change
  const handleAddressChange = (
    index: number,
    field: keyof DeliveryAddress,
    value: string | null
  ) => {
    setDeliveryData((prevData) =>
      prevData.map(
        (item, idx) =>
          idx === index
            ? {
                ...item,
                deliveryAddress: {
                  ...item.deliveryAddress,
                  [field]: value, // Update only the specified field
                },
              }
            : item // Return other items unchanged
      )
    );
  };

  // handle package dimension change
  const handleDimensionChange = (
    index: number,
    field: keyof PackageDimesions,
    value: any | null
  ) => {
    setDeliveryData((prevData) =>
      prevData.map((item, idx) =>
        idx === index
          ? {
              ...item,
              PackageDimesions: {
                ...item.PackageDimesions,
                [field]: value, // Update the specific field
              },
            }
          : item
      )
    );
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

  const updateDropdownStates = (index: number, states: string[]) => {
    setDropdownStates((prevStates) => ({
      ...prevStates,
      [index]: states, // Update states for the specific index
    }));
  };

  // handle address country change
  const handleCountryChange = (index: number, value: string | null) => {
    setDeliveryData((prevData) => {
      return prevData.map(
        (item, idx) =>
          idx === index
            ? {
                ...item,
                deliveryAddress: {
                  ...item.deliveryAddress,
                  country: value,
                },
              }
            : item // Keep other items unchanged
      );
    });

    // const selectedCountryData = countries?.find(
    //   (country) => country.name === value
    // );
    // setSelectedStates(selectedCountryData ? selectedCountryData?.states : []);
    const selectedCountryData = countries?.find(
      (country) => country.name === value
    );
    const states = selectedCountryData ? selectedCountryData.states : [];
    updateDropdownStates(index, states);
  };
  //

  // handle address state change
  const handleStateChange = (
    index: number,
    value: string | null,
    country?: string
  ) => {
    setDeliveryData((prevData) =>
      prevData.map((item, idx) =>
        idx === index
          ? {
              ...item,
              deliveryAddress: {
                ...item.deliveryAddress,
                state: value,
              },
            }
          : item
      )
    );

    // Fetch cities if state and country are present
    if (value && country) {
      getCities(value, country, index);
    } else if (value && deliveryData[index]?.deliveryAddress?.country) {
      getCities(value, deliveryData[index].deliveryAddress.country, index);
    }
  };

  // handle address city change
  const getCities = async (state: string, country: any, index: number) => {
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
      // setSelectedCities(result?.data); // Update selected cities based on fetched data
      setDropdownCities((prevCities) => ({
        ...prevCities,
        [index]: result?.data || [],
      }));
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
      getCities(addressComponents.state, addressComponents.country, index);
    });
  };

  // api - get shipment data
  const [
    getShipmentAction,
    {
      loading: getShipmentLoading,
      data: getShipmentData,
      error: getShipmentError,
    },
  ] = useLazyQuery(GET_SHIPMENT_BY_ID, {
    onCompleted: (response: any) => {
      if (response?.getShipment?.success) {
        const shipmentData = response?.getShipment?.data;
        // Populate initialValues
        setInitialValues((prev) => ({
          ...prev,
          ...(shipmentData?.productName && {
            productName: shipmentData?.productName,
          }),
          expiryDate: shipmentData?.expiryDate,
          estimateTime: shipmentData?.estimateTime,
          exceptedAmount: shipmentData?.exceptedAmount,
          ...(shipmentData?.deliveryData?.[0]?.deliveryAddress && {
            deliveryAddress:
              shipmentData?.deliveryData?.[0]?.deliveryAddress ||
              prev?.deliveryAddress,
          }),
        }));

        // Populate deliveryData
        setDeliveryData(
          shipmentData?.deliveryData?.length
            ? shipmentData?.deliveryData?.map((delivery: any) => ({
                deliveryAddress: delivery?.deliveryAddress,
                PackageDimesions: delivery?.PackageDimesions,
              }))
            : deliveryAddr
        );
        shipmentData?.deliveryData?.forEach((delivery: any, index: number) => {
          const country = delivery?.deliveryAddress?.country;
          const state = delivery?.deliveryAddress?.state;

          if (country) {
            handleCountryChange(index, country);
          }
          if (state) {
            handleStateChange(index, state, country);
          }
        });
      } else {
        console.error(
          'Failed to fetch shipment data:',
          response?.getShipment?.message
        );
      }
    },
  });

  // function to fetch shipment data based on PO ID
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

  // function to handle save shipment
  const handleSaveShipment = async () => {
    // validate preferredLogistic
    if (!preferredLogistic || preferredLogistic.length === 0) {
      toast.error('Please select at least one preferred logistic option');
      return;
    }

    // Validate pickupData
    const hasInvalidPickupData =
      !pickupData?.addressLine1 ||
      !pickupData?.city ||
      !pickupData?.state ||
      !pickupData?.country ||
      !pickupData?.zipCode;

    if (poSelectionType === 'Seller' && hasInvalidPickupData) {
      toast.error(
        'Please ensure all required fields in pickup address are filled'
      );
      return;
    }

    // validate deliveryData
    const hasInvalidDeliveryData = deliveryData?.some((data) => {
      const { deliveryAddress, PackageDimesions } = data;
      return (
        !deliveryAddress?.addressLine1 ||
        !deliveryAddress?.city ||
        !deliveryAddress?.state ||
        !deliveryAddress?.country ||
        !deliveryAddress?.zipCode ||
        !PackageDimesions?.boxCount ||
        !PackageDimesions?.height ||
        !PackageDimesions?.length ||
        !PackageDimesions?.weight ||
        !PackageDimesions?.width ||
        !PackageDimesions?.measurementUnit ||
        !PackageDimesions?.unit
      );
    });

    if (hasInvalidDeliveryData) {
      toast.error(
        'Please ensure all required fields in Delivery Data are filled'
      );
      return;
    }

    const newBody = {
      poId: initialValues?.PoId,
      createdAt: initialValues?.createdAt ?? '',
      preferredLogistic: preferredLogistic,
    };
    // store in redux
    dispatch({ type: SET_CHOOSE_SHIPMENT_DATA, payload: newBody });

    const input = {
      productName: initialValues.productName,
      quantity: sellerQuantity || '',
      ppdPoId: initialValues?.PoId,
      deliveryData,
      pickupAddress: pickupData,
    };

    try {
      // api call - save shipment
      const { data } = await saveShipmentAction({
        variables: {
          input,
        },
      });

      if (data?.saveShipment?.success) {
        toast.success(data?.saveShipment?.message);
        router.push('/app/rfq/shipment-option/choose-shipment');
      } else {
        toast.error(data?.saveShipment?.message);
      }
    } catch (err) {
      console.error('Error saving shipment:', err);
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
    <>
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
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
          }) => {
            return (
              <>
                <form onSubmit={handleSubmit} className="p-2">
                  <div className="container m-0 p-0">
                    <div className="row">
                      <div className="col-12 col-lg-8 col-xl-6">
                        <div className="row">
                          {/* Preferred Logistic Options */}
                          <div>
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom fw-medium">
                                Preferred Logistic Options
                                <span className="text-danger">*</span> :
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
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom fw-medium">
                                Arrange logistics Direct Delivery (Without
                                Processing)
                                <span className="form-label-required">*</span> :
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
                                    setDeliveryData(deliveryAddr);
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
                                      // productId: ''
                                    }));
                                    setSellerStatus('');
                                    setSellerQuantity(null);
                                    setSellerUnit('');
                                    setDeliveryData(deliveryAddr);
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
                          </div>
                          {/* select PO */}
                          <div className="col-12">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom">
                                Select PO
                              </span>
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
                                  (opt: any) => opt.value === values.PoId
                                ) || null
                              }
                              onChange={(selectedOption: any) => {
                                const selectedOrder = selectedOption?.data;

                                setInitialValues((prev: any) => ({
                                  ...prev,
                                  PoId: selectedOrder?.id,
                                  createdAt: selectedOrder?.createdAt,
                                  productName:
                                    selectedOrder?.item?.name ||
                                    selectedOrder?.productName,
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
                                      ? selectedOrder?.seller?.address?.country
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
                                      ? selectedOrder?.seller?.address?.zipCode
                                      : '',
                                }));

                                setPickupData({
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
                                  city:
                                    selectedOrder?.orderStatus === 'DELIVERED'
                                      ? selectedOrder?.deliveryAddress?.city
                                      : selectedOrder?.pickupAddress?.city,
                                  state:
                                    selectedOrder?.orderStatus === 'DELIVERED'
                                      ? selectedOrder?.deliveryAddress?.state
                                      : selectedOrder?.pickupAddress?.state,
                                  country:
                                    selectedOrder?.orderStatus === 'DELIVERED'
                                      ? selectedOrder?.deliveryAddress?.country
                                      : selectedOrder?.pickupAddress?.country,
                                  zipCode:
                                    selectedOrder?.orderStatus === 'DELIVERED'
                                      ? selectedOrder?.deliveryAddress?.zipCode
                                      : selectedOrder?.pickupAddress?.zipCode,
                                });

                                setSellerStatus(selectedOrder?.orderStatus);
                                setSellerQuantity(
                                  selectedOrder?.item?.quantity
                                );
                                setSellerUnit(selectedOrder?.item?.unit);
                              }}
                              // isDisabled={edit}
                            />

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
                              {errors.productName && touched.productName && (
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
                                id="quantity"
                                className="form-control"
                                name="quantity"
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
                                id="status"
                                className="form-control"
                                name="status"
                                value={SellerStatus}
                                disabled
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* pickup address */}
                  {poSelectionType === 'Seller' && (
                    <PickupAddressComponent
                      editPickup={SellerStatus !== 'DELIVERED'}
                      pickupData={pickupData}
                      handleBlur={handleBlur}
                      setPickupData={setPickupData}
                      countries={countries}
                      handleChange={handleChange}
                      touched={touched}
                      errors={errors}
                      handleCountryChange={values}
                      pickupCities={pickupCities}
                      setPickupCities={setPickupCities}
                    />
                  )}

                  {/* Delivery Data */}
                  <div className="row ">
                    <div className="col-12 mt-3">
                      <div className="row mb-2">
                        <div className="">
                          <h5 className="mt-5">
                            Delivery Data{' '}
                            <span className="form-label-required">*</span>
                          </h5>
                          <div className=''>
                            {deliveryData?.map((data, index) => (
                              <DeliveryDataComponent
                                key={index}
                                index={index}
                                data={data}
                                countries={countries}
                                states={dropdownStates[index] || []}
                                cities={dropdownCities[index] || []}
                                poSelectionType={poSelectionType}
                                handleAddressChange={handleAddressChange}
                                handleCountryChange={handleCountryChange}
                                handleStateChange={handleStateChange}
                                handleDimensionChange={handleDimensionChange}
                                removeDeliveryData={removeDeliveryData}
                                initializeAutocomplete={initializeAutocomplete}
                              />
                            ))}
                            {poSelectionType !== 'Seller' && (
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
                  <div className="mt-5 d-flex justify-content-center">
                    <button
                      className={`btn-filled`}
                      type="submit"
                      disabled={saveShipmentLoading}
                      onKeyDown={(e) => {
                        if (e?.key === 'Enter') {
                          e?.preventDefault();
                        }
                      }}
                    >
                      {!saveShipmentLoading ? (
                        'Proceed to shipment Booking'
                      ) : (
                        <ButtonSpinner />
                      )}
                    </button>
                  </div>
                </form>
              </>
            );
          }}
        </Formik>
      </div>
    </>
  );
};

export default ShipmentOption;
