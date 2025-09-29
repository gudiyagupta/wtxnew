'use client';
import React, { useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
// const validationSchema = Yup.object().shape({
//   addressLine1: Yup.string().required('Address 1 is required'),
//   city: Yup.string().required('City is required'),
//   country: Yup.string().required('Country is required'),
//   state: Yup.string().required('State is required'),
//   zipCode: Yup.string().required('zipCode is required'),
//   phone: Yup.string().required('phone is required'),
//   pickupDate: Yup.string().required('Shipment Date is required'),
// });

const SellerShipmentDetail = (props: any) => {
  const {
    values,
    errors,
    files,

    touched,
    handleChange,
    setFieldValue,
    handleBlur,
    SellerStatus,
    setInitialValues,
    initialValue,
    ID,
  } = props;
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cDeliveryountriesAndStates, setDeliveryCountriesAndStates] =
    useState<any>([]);
  const [states, setStates] = useState<any>([]);

  const [cities, setCities] = useState<any>([]);
  const [Deliverystates, setDeliverystates] = useState<any>([]);
  const [Deliverycities, setDeliverycities] = useState<any>([]);
  // Get list of countries and states
  useEffect(() => {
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

    fetchData();
  }, []);
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
    setFieldValue('country', selectedCountry);
    setFieldValue('state', '');
    setFieldValue('city', '');
  };
  useEffect(() => {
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
        setDeliveryCountriesAndStates(result?.data);
      } catch (error) {
        console.log('error', error);
      }
    };

    fetchData();
  }, []);

  const getCities = async (state: string, country: string) => {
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
      setCities(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };
  useEffect(() => {
    if (initialValue?.city) {
      getCities(initialValue?.state, initialValue?.country);
    }
  }, [initialValue]);
  const DeliveryhandleCountryChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setDeliverystates(selectedCountryData?.states || []);
    setDeliverycities([]);
    setFieldValue('deliveryAddress.country', selectedCountry);
    setFieldValue('deliveryAddress.state', '');
    setFieldValue('deliveryAddress.city', '');
  };

  const DeliverygetCities = async (state: string, country: string) => {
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
      setDeliverycities(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };
  useEffect(() => {
    if (initialValue?.deliveryAddress?.city) {
      DeliverygetCities(
        initialValue?.deliveryAddress?.state,
        initialValue?.deliveryAddress?.country
      );
    }
  }, [initialValue]);
  useEffect(() => {
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('addressLine1') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        const address: any = place.address_components;
        const newAdd: any = [];
        const newAdd1: any = [];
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
              setFieldValue('country', item.long_name);

              setFieldValue(
                'addressLine1',
                newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name
              );
              setFieldValue('addressLine2', newAdd1.join(' '));
              setInitialValues((prev: any) => ({
                ...prev,
                attachments: files,
                country: item.long_name,
                addressLine1:
                  newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
                addressLine2: newAdd1.join(' '),
              }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setFieldValue('state', item.long_name);
              setInitialValues((prev: any) => ({
                ...prev,
                attachments: files,
                state: item.long_name,
              }));
              break;
            }
            case 'locality': {
              setFieldValue('city', item.long_name);
              setInitialValues((prev: any) => ({
                ...prev,
                attachments: files,
                city: item.long_name,
              }));
              break;
            }
            case 'postal_code': {
              setFieldValue('zipCode', item.long_name);
              setInitialValues((prev: any) => ({
                ...prev,
                attachments: files,
                zipCode: item.long_name,
              }));
              break;
            }
            default:
              break;
          }
        }
        const selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );

        setStates(selectedCountryData?.states || []);
        getCities(state, country);
      });
    }, 1000);
  }, []);
  useEffect(() => {
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('deliveryAddressline1') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        const address: any = place.address_components;
        const newAdd: any = [];
        const newAdd1: any = [];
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
              setFieldValue('deliveryAddress.country', item.long_name);
              setFieldValue(
                'deliveryAddress.addressLine1',
                newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name
              );
              setFieldValue('deliveryAddress.addressLine2', newAdd1.join(' '));
              
              // Don't populate initial values with existing data if status is DELIVERED
              if (SellerStatus !== 'DELIVERED') {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    country: item.long_name, // Update only the country
                    addressLine1:
                      newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
                    addressLine2: newAdd1.join(' '),
                  },
                }));
              }
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setFieldValue('deliveryAddress.state', item.long_name);
              
              // Don't populate initial values with existing data if status is DELIVERED
              if (SellerStatus !== 'DELIVERED') {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    state: item.long_name, // Update only the country
                  },
                }));
              }
              break;
            }
            case 'locality': {
              setFieldValue('deliveryAddress.city', item.long_name);
              
              // Don't populate initial values with existing data if status is DELIVERED
              if (SellerStatus !== 'DELIVERED') {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    city: item.long_name, // Update only the country
                  },
                }));
              }
              break;
            }
            case 'postal_code': {
              setFieldValue('deliveryAddress.zipCode', item.long_name);
              
              // Don't populate initial values with existing data if status is DELIVERED
              if (SellerStatus !== 'DELIVERED') {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    zipCode: item.long_name, // Update only the country
                  },
                }));
              }
              break;
            }
            default:
              break;
          }
        }
        const selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );

        setDeliverystates(selectedCountryData?.states || []);
        DeliverygetCities(state, country);
      });
    }, 1000);
  }, []);
  return (
    <div>
      <div>
        <div className="mt-5">
          <div className="row  w-50">
            <h5>
              Pick Up Address <span className="text-danger">*</span>
            </h5>
            <div className=" col-12 ">
              <input
                type="text"
                id="addressLine1"
                className="form-control"
                placeholder="2 Street"
                name="addressLine1"
                disabled={ID}
                value={values?.addressLine1}
                onChange={(e: any) => {
                  setInitialValues((prev: any) => ({
                    ...prev,
                    addressLine1: e.target.value,
                  }));
                }}
                onBlur={handleBlur}
              />
              {touched.addressLine1 && errors.addressLine1 && (
                <div className="text-danger">{errors.addressLine1}</div>
              )}
            </div>
            <div className="col-12 mt-2">
              <input
                type="text"
                id="addressLine2"
                className="form-control"
                placeholder="Nevada Store"
                name="addressLine2"
                value={values?.addressLine2}
                disabled={ID}
                onChange={(e: any) => {
                  setInitialValues((prev: any) => ({
                    ...prev,
                    addressLine2: e.target.value,
                  }));
                }}
              />
            </div>
            <div className="col-12 mt-2">
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name="country"
                  onChange={(e: any) => {
                    handleChange(e);
                    handleCountryChange(e);

                    setInitialValues((prev: any) => ({
                      ...prev,
                      country: e.target.value,
                    }));
                  }}
                  value={values?.country}
                  disabled={ID}
                >
                  <option value="">Select</option>
                  {countriesAndStates?.map((item: any, index: number) => (
                    <option key={index} value={item?.name}>
                      {item?.name}
                    </option>
                  ))}
                </select>
              </div>

              {touched.country && errors.country && (
                <div className="text-danger">{errors.country}</div>
              )}
            </div>
            <div className="col-12 mt-2">
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name="state"
                  onChange={async (e: any) => {
                    handleChange(e);
                    await getCities(e.target.value, values?.country);
                    setFieldValue('city', '');
                    setInitialValues((prev: any) => ({
                      ...prev,
                      state: e.target.value,
                    }));
                  }}
                  value={values?.state}
                  disabled={ID}
                >
                  <option value="">Select</option>
                  {countriesAndStates
                    ?.find((item1: any) => item1.name === values?.country)
                    ?.states?.map((item: any) => (
                      <option key={item?.id} value={item?.name}>
                        {item?.name}
                      </option>
                    ))}
                </select>
              </div>

              {touched.state && errors.state && (
                <div className="text-danger">{errors.state}</div>
              )}
            </div>
            <div className="col-12 mt-2">
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name="city"
                  value={values?.city}
                  onChange={(e: any) => {
                    setInitialValues((prev: any) => ({
                      ...prev,
                      city: e.target.value,
                    }));
                  }}
                  disabled={ID}
                >
                  <option value="">Select</option>
                  {cities?.map((item: any, index: number) => (
                    <option key={index} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {touched.city && errors.city && (
                <div className="text-danger">{errors.city}</div>
              )}
            </div>
            <div className="col-12 mt-2">
              <input
                type="text"
                id="zipCode"
                className="form-control"
                placeholder="22002"
                value={values?.zipCode}
                name="zipCode"
                onChange={(e: any) => {
                  setInitialValues((prev: any) => ({
                    ...prev,
                    zipCode: e.target.value,
                  }));
                }}
                onBlur={handleBlur}
                disabled={ID}
              />
              {touched.zipCode && errors.zipCode && (
                <div className="text-danger">{errors.zipCode}</div>
              )}
            </div>
          </div>
        </div>

        <div className="row mt-2 w-50">
          <h5>
            Delivery Address <span className="text-danger">*</span>
          </h5>
          <div className="col-12 mt-2">
            <input
              type="text"
              id="deliveryAddressline1"
              className="form-control"
              placeholder="2 Street"
              name={`deliveryAddress.addressLine1`}
              value={values?.deliveryAddress?.addressLine1}
              onChange={(e: any) => {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    addressLine1: e.target.value,
                  },
                }));
              }}
              onBlur={handleBlur}
              disabled={ID}
            />
            {touched.deliveryAddress?.addressLine1 &&
              errors.deliveryAddress?.addressLine1 && (
                <div className="text-danger">
                  {errors.deliveryAddress.addressLine1}
                </div>
              )}
          </div>
          <div className="col-12 mt-2">
            <input
              type="text"
              id="inputProductName"
              className="form-control"
              placeholder="Nevada Store"
              name={`deliveryAddress.addressLine2`}
              value={values?.deliveryAddress?.addressLine2}
              disabled={ID}
              onChange={(e: any) => {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    addressLine2: e.target.value,
                  },
                }));
              }}
              onBlur={handleBlur}
            />
          </div>
          <div className="col-12 mt-2">
            <div className="custom-select-dropdown">
              <select
                className="form-control"
                name={`deliveryAddress.country`}
                disabled={ID}
                onChange={(e: any) => {
                  handleChange(e);
                  DeliveryhandleCountryChange(e);

                  setInitialValues((prev: any) => ({
                    ...prev,
                    deliveryAddress: {
                      ...prev.deliveryAddress, // Retain previous values
                      country: e.target.value,
                    },
                  }));
                }}
                value={values?.deliveryAddress?.country}
              >
                <option value="">Select</option>
                {cDeliveryountriesAndStates?.map((item: any, index: number) => (
                  <option key={index} value={item?.name}>
                    {item?.name}
                  </option>
                ))}
              </select>
              {touched.deliveryAddress?.country &&
                errors.deliveryAddress?.country && (
                  <div className="text-danger">
                    {errors.deliveryAddress.country}
                  </div>
                )}
            </div>
          </div>
          <div className="col-12 mt-2">
            <div className="custom-select-dropdown">
              <select
                className="form-control"
                name={`deliveryAddress.state`}
                disabled={ID}
                onChange={async (e: any) => {
                  handleChange(e);
                  await DeliverygetCities(
                    e.target.value,
                    values?.deliveryAddress?.country
                  );
                  setFieldValue(`deliveryAddress.city`, '');
                  setInitialValues((prev: any) => ({
                    ...prev,
                    deliveryAddress: {
                      ...prev.deliveryAddress, // Retain previous values
                      state: e.target.value,
                    },
                  }));
                }}
                value={values?.deliveryAddress?.state}
              >
                <option value="">Select</option>
                {cDeliveryountriesAndStates
                  ?.find(
                    (item1: any) =>
                      item1.name === values?.deliveryAddress?.country
                  )
                  ?.states?.map((item: any) => (
                    <option key={item?.id} value={item?.name}>
                      {item?.name}
                    </option>
                  ))}
              </select>
              {touched.deliveryAddress?.state &&
                errors.deliveryAddress?.state && (
                  <div className="text-danger">
                    {errors.deliveryAddress.state}
                  </div>
                )}
            </div>
          </div>
          <div className="col-12 mt-2">
            <div className="custom-select-dropdown">
              <select
                className="form-control"
                name={`deliveryAddress.city`}
                disabled={ID}
                onChange={(e: any) => {
                  setInitialValues((prev: any) => ({
                    ...prev,
                    deliveryAddress: {
                      ...prev.deliveryAddress, // Retain previous values
                      city: e.target.value,
                    },
                  }));
                }}
                value={values?.deliveryAddress?.city}
              >
                <option value="">Select</option>
                {Deliverycities?.map((item: any, index: number) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {touched.deliveryAddress?.city &&
                errors.deliveryAddress?.city && (
                  <div className="text-danger">
                    {errors.deliveryAddress.city}
                  </div>
                )}
            </div>
          </div>
          <div className="col-12 mt-2">
            <input
              type="text"
              id="zipCode"
              className="form-control"
              placeholder="22002"
              value={values?.deliveryAddress?.zipCode}
              name={`deliveryAddress.zipCode`}
              onChange={(e: any) => {
                setInitialValues((prev: any) => ({
                  ...prev,
                  deliveryAddress: {
                    ...prev.deliveryAddress, // Retain previous values
                    zipCode: e.target.value,
                  },
                }));
              }}
              disabled={ID}
              onBlur={handleBlur}
            />
            {touched.deliveryAddress?.zipCode &&
              errors.deliveryAddress?.zipCode && (
                <div className="text-danger">
                  {errors.deliveryAddress.zipCode}
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerShipmentDetail;
