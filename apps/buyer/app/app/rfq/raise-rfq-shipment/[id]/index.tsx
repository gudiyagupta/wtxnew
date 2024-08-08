'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../../assets/dropdown.png';
import trash from '../../../../../assets/trash.png';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Spinner } from '@wtx/shared/ui';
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
const validationSchema = Yup.object().shape({
  addressLine1: Yup.string().required('Address 1 is required'),
  // addressLine2: Yup.string().required('Address 2 is required'),
  city: Yup.string().required('City is required'),
  country: Yup.string().required('Country is required'),
  state: Yup.string().required('State is required'),
  zipCode: Yup.string().required('zipCode is required'),
  phone: Yup.string().required('phone is required'),
  pickupDate: Yup.string().required('Shipment Date is required'),
});

const ViewRaiseRFQ = () => {
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cDeliveryountriesAndStates, setDeliveryCountriesAndStates] =
    useState<any>([]);
  const [error, setError] = useState('');
  const [states, setStates] = useState<any>([]);
  const [loading, setloading] = useState<boolean>(false);
  const [cities, setCities] = useState<any>([]);
  const [Deliverystates, setDeliverystates] = useState<any>([]);
  const [Deliverycities, setDeliverycities] = useState<any>([]);
  const { id } = useParams();
  const router = useRouter();
  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);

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
    formik.setFieldValue('country', selectedCountry);
    formik.setFieldValue('state', '');
    formik.setFieldValue('city', '');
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
  const DeliveryhandleCountryChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setDeliverystates(selectedCountryData?.states || []);
    setDeliverycities([]);
    formik.setFieldValue('deliveryAddress.country', selectedCountry);
    formik.setFieldValue('deliveryAddress.state', '');
    formik.setFieldValue('deliveryAddress.city', '');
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

  const handleNavigate = () => {
    router.push(`/app/carrier/${id}`);
  };

  const formik = useFormik({
    initialValues: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      state: '',
      zipCode: '',
      city: '',
      phone: '',
      dimensions: '',
      deliveryAddress: {
        addressLine1: '',
        addressLine2: '',
        country: '',
        state: '',
        zipCode: '',
        phone: '',
        city: '',
      },
      pickupDate: '',
    },
    validationSchema: validationSchema,
    onSubmit: (values: any) => {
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
      setloading(true);
      const newPackageDimensions = packages.map((obj) => ({
        length: parseFloat(obj.dimension.length),
        height: parseFloat(obj.dimension.height),
        width: parseFloat(obj.dimension.width),
        measurementUnit: obj.dimension.unit,
        weight: parseFloat(obj.weight.noOfboxes),
        unit: obj.weight.unit,
        boxCount: parseFloat(obj.numberOfBoxes),
      }));
      const NewBody = {
        pickupAddress: {
          addressLine1: values?.addressLine1,
          addressLine2: values?.addressLine2,
          city: values?.city,
          country: values?.country,
          phone: values?.phone,
          zipCode: values?.zipCode,
          state: values?.state,
          ship_date: values?.pickupDate,
        },
        deliveryAddress: values?.deliveryAddress,
        dimensions: newPackageDimensions,
      };
      console.log('newbody', NewBody);
      const data = JSON.stringify(NewBody);
      window?.localStorage?.setItem('BuyerShipmentDetails', data);
      setError('');
      handleNavigate();
      setloading(false);
    },
  });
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
              formik.setFieldValue('country', item.long_name);
              formik.setFieldValue(
                'addressLine1',
                newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name
              );
              formik.setFieldValue('addressLine2', newAdd1.join(' '));

              // setLocation((prev) => ({
              //   ...prev,
              //   address1: newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
              //   address2: newAdd1.join(' '),
              //   country: item.long_name,
              // }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              formik.setFieldValue('state', item.long_name);
              break;
            }
            case 'locality': {
              formik.setFieldValue('city', item.long_name);
              break;
            }
            case 'postal_code': {
              formik.setFieldValue('zipCode', item.long_name);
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
        // setFieldValue("address1",address[0].long_name)
        // setFieldValue("address2",address[1].long_name)
        // setFieldValue("country",address[7].long_name)
        // setFieldValue("state",address[6].long_name)
        // setFieldValue("city",address[4].long_name)
        // setFieldValue("pincode",address[8].long_name)
      });
    }, 1000);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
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
              formik.setFieldValue('deliveryAddress.country', item.long_name);
              formik.setFieldValue(
                'deliveryAddress.addressLine1',
                newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name
              );
              formik.setFieldValue('deliveryAddress.addressLine2', newAdd1.join(' '));

              // setLocation((prev) => ({
              //   ...prev,
              //   address1: newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
              //   address2: newAdd1.join(' '),
              //   country: item.long_name,
              // }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              formik.setFieldValue('deliveryAddress.state', item.long_name);
              break;
            }
            case 'locality': {
              formik.setFieldValue('deliveryAddress.city', item.long_name);
              break;
            }
            case 'postal_code': {
              formik.setFieldValue('deliveryAddress.zipCode', item.long_name);
              break;
            }
            default:
              break;
          }
        }
        let selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );

        setDeliverystates(selectedCountryData?.states || []);
        DeliverygetCities(state, country);
        // setFieldValue("address1",address[0].long_name)
        // setFieldValue("address2",address[1].long_name)
        // setFieldValue("country",address[7].long_name)
        // setFieldValue("state",address[6].long_name)
        // setFieldValue("city",address[4].long_name)
        // setFieldValue("pincode",address[8].long_name)
      });
    }, 1000);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);
  return (
    <div className="container">
      <form onSubmit={formik.handleSubmit}>
        <div className="table-tabs rounded rf-det-container">
          <div className="d-flex justify-content-between detail-top-box">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Go Back</h5>
            </div>
          </div>
          <div className="mt-5">
            <h4 className="text-center mb-9">Shipment Details</h4>

            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3">
                <label className="col-form-label">Pick Up Address</label>
              </div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <input
                  type="text"
                  id="addressLine1"
                  className="form-control"
                  placeholder="2 Street"
                  name="addressLine1"
                  value={formik.values.addressLine1}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {formik.touched.addressLine1 &&
                typeof formik.errors.addressLine1 === 'string' ? (
                  <div className="text-danger">
                    {formik.errors.addressLine1}
                  </div>
                ) : null}
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="addressLine2"
                  className="form-control"
                  placeholder="Nevada Store"
                  name="addressLine2"
                  value={formik.values.addressLine2}
                  onChange={formik.handleChange}
                  // onBlur={formik.handleBlur}
                />
                {/* {formik.touched.addressLine2 &&
                typeof formik.errors.addressLine2 === 'string' ? (
                  <div className="text-danger">
                    {formik.errors.addressLine2}
                  </div>
                ) : null} */}
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <div className="custom-select-dropdown">
                  <select
                    className="form-control"
                    name="country"
                    onChange={(e: any) => {
                      formik.handleChange(e);
                      handleCountryChange(e);
                    }}
                    value={formik.values.country}
                  >
                    <option value="">Select</option>
                    {countriesAndStates?.map((item: any, index: number) => (
                      <option key={index} value={item?.name}>
                        {item?.name}
                      </option>
                    ))}
                  </select>
                  <img
                    src={dropdown.src}
                    className="dropdown-icon"
                    alt="dropdown"
                  />
                </div>

                {formik.touched.country &&
                typeof formik.errors.country === 'string' ? (
                  <div className="text-danger">{formik.errors.country}</div>
                ) : null}
              </div>
              <div className="col-md-4">
                <div className="custom-select-dropdown">
                  <select
                    className="form-control"
                    name="state"
                    onChange={async (e: any) => {
                      formik.handleChange(e);
                      await getCities(e.target.value, formik.values.country);
                      formik.setFieldValue('city', '');
                    }}
                    value={formik.values.state}
                  >
                    <option value="">Select</option>
                    {states?.map((item: any, index: number) => (
                      <option key={index} value={item?.name}>
                        {item?.name}
                      </option>
                    ))}
                  </select>
                  <img
                    src={dropdown.src}
                    className="dropdown-icon"
                    alt="dropdown"
                  />
                </div>

                {formik.touched.state &&
                typeof formik.errors.state === 'string' ? (
                  <div className="text-danger">{formik.errors.state}</div>
                ) : null}
                {/* <select
                    className="form-control"
                    name="state"
                    onChange={async (e: any) => {
                      formik.handleChange(e);
                      await getCities(e.target.value, formik.values.country);
                      formik.setFieldValue('city', '');
                    }}
                    value={formik.values.state}
                    required
                  >
                    <option value="">Select</option>
                    {states?.map((item: any, index: number) => (
                      <option key={index} value={item?.name}>
                        {item?.name}
                      </option>
                    ))}
                  </select>
                  <img
                    src={dropdown.src}
                    className="dropdown-icon"
                    alt="dropdown"
                  /> */}
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>
              <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
                <div className="custom-select-dropdown">
                  <select
                    className="form-control"
                    name="city"
                    value={formik.values.city}
                    onChange={formik.handleChange}
                  >
                    <option value="">Select</option>
                    {cities?.map((item: any, index: number) => (
                      <option key={index} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <img
                    src={dropdown.src}
                    className="dropdown-icon"
                    alt="dropdown"
                  />
                </div>

                {formik.touched.city &&
                typeof formik.errors.city === 'string' ? (
                  <div className="text-danger">{formik.errors.city}</div>
                ) : null}
                {/* <select
                    className="form-control"
                    name="city"
                    onChange={formik.handleChange}
                    value={formik.values.city}
                    required
                  >
                    <option value="">Select</option>
                    {cities?.map((item: any, index: number) => (
                      <option key={index} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <img
                    src={dropdown.src}
                    className="dropdown-icon"
                    alt="dropdown"
                  />
                </div> */}
              </div>

              <div className="col-md-4">
                <input
                  type="text"
                  id="zipCode"
                  className="form-control"
                  placeholder="22002"
                  value={formik.values.zipCode}
                  name="zipCode"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {formik.touched.zipCode &&
                typeof formik.errors.zipCode === 'string' ? (
                  <div className="text-danger">{formik.errors.zipCode}</div>
                ) : null}
                {/* <input
                  type="text"
                  id="zipCode"
                  className="form-control"
                  placeholder="22002"
                  value={formik.values.zipCode}
                  name="zipCode"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  required
                /> */}
              </div>
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>

              <div className="col-md-4">
                <input
                  type="text"
                  id="phone"
                  className="form-control"
                  placeholder="Phone Number"
                  value={formik.values.phone}
                  name="phone"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {formik.touched.phone &&
                typeof formik.errors.phone === 'string' ? (
                  <div className="text-danger">{formik.errors.phone}</div>
                ) : null}
                {/* <input
                  type="text"
                  id="phone"
                  className="form-control"
                  placeholder="Phone Number"
                  value={formik.values.phone}
                  name="phone"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  required
                /> */}
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-12 col-md-12 col-lg-12 mt-3">
              <div className="row mb-2">
                <div className="">
                  <h5 className="mt-5">Package dimension/weight</h5>
                  {packages.map((packageItem, index) => (
                    <>
                      <div className="row align-items-center mb-3 dimensions_section position-relative">
                        <div className="col-md-6">
                          <label htmlFor="dimension" className="py-2">
                            Dimension (L x W x H Per Box)
                          </label>
                          <div className="d-flex ">
                            <div className="d-flex align-items-center input-group me-1">
                              <label htmlFor="length" className="me-2">
                                L
                              </label>
                              <input
                                type="number"
                                id="length"
                                className="form-control "
                                placeholder="L"
                                value={packageItem.dimension.length}
                                onChange={(e) =>
                                  handleDimensionChange(
                                    index,
                                    'length',
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                            <div className="d-flex align-items-center input-group me-1">
                              <label htmlFor="width" className="me-2">
                                W
                              </label>
                              <input
                                type="number"
                                id="width"
                                className="form-control"
                                placeholder="W"
                                onChange={(e) =>
                                  handleDimensionChange(
                                    index,
                                    'width',
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                            <div className="d-flex align-items-center input-group me-1">
                              <label htmlFor="height" className="me-2">
                                H
                              </label>
                              <input
                                type="number"
                                id="height"
                                className="form-control"
                                placeholder="H"
                                onChange={(e) =>
                                  handleDimensionChange(
                                    index,
                                    'height',
                                    e.target.value
                                  )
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
                              <option value="">Select</option>
                              <option value="centimeter">CM</option>
                              <option value="inch">INCH</option>
                            </select>
                          </div>
                        </div>
                        <div className="col-md-5 d-flex justify-items-evenly">
                          <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                            <label htmlFor="weight-div" className="py-2">
                              Weight (Per Box)
                            </label>
                            <div id="weight-div" className="d-flex flex-row">
                              <input
                                type="number"
                                id="weight"
                                className="form-control me-2 w-50"
                                placeholder=""
                                value={packageItem.weight.noOfboxes}
                                onChange={(e) =>
                                  handleWeightChange(
                                    index,
                                    'noOfboxes',
                                    e.target.value
                                  )
                                }
                              />
                              <select
                                className="input-group-text dropdown_small_screen"
                                id="weightUnit"
                                value={packageItem.weight.unit}
                                onChange={(e) =>
                                  handleWeightChange(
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
                              value={packageItem.numberOfBoxes}
                              onChange={(e) =>
                                handleNumberOfBoxesChange(index, e.target.value)
                              }
                            />
                          </div>
                        </div>
                        {/* Put delete and other icon here...  */}
                        {/* This one is for smaller devices... */}
                        <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end">
                          <img
                            src={trash.src}
                            onClick={() => removePackage(index)}
                            className="cursor-pointer"
                          />
                        </div>
                        {/* This one is for bigger screens... */}
                        <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                          <img
                            src={trash.src}
                            alt="del icon"
                            onClick={() => removePackage(index)}
                            className="cursor-pointer"
                          />
                        </div>
                      </div>
                    </>
                  ))}
                  <div
                    className="col-3 d-flex my-4 tit-11 cursor-pointer package_container"
                    onClick={() => addPackage()}
                  >
                    <i className="bi bi-plus mx-2 add_package_icon"></i>
                    <p className="mb-0 mt-1"> Add another package</p>
                  </div>
                </div>
                {error && <p className="text-danger">{error}</p>}
              </div>
            </div>
          </div>
          <div className="mt-2">
            <p className="fw-bold">Please fill the below required details:</p>
          </div>
          <div className="row my-4 mx-2 align-items-center">
            <div className="col-md-3">
              <label className="col-form-label">Delivery Address</label>
            </div>
            <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
              <input
                type="text"
                id="deliveryAddressline1"
                className="form-control"
                placeholder="2 Street"
                name={`deliveryAddress.addressLine1`}
                value={formik.values.deliveryAddress.addressLine1}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                required
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="Nevada Store"
                name={`deliveryAddress.addressLine2`}
                value={formik.values.deliveryAddress.addressLine2}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                // required
              />
            </div>
          </div>
          <div className="row my-4 mx-2 align-items-center">
            <div className="col-md-3"></div>
            <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name={`deliveryAddress.country`}
                  onChange={(e: any) => {
                    formik.handleChange(e);
                    DeliveryhandleCountryChange(e);
                  }}
                  value={formik.values.deliveryAddress.country}
                  required
                >
                  <option value="">Select</option>
                  {cDeliveryountriesAndStates?.map(
                    (item: any, index: number) => (
                      <option key={index} value={item?.name}>
                        {item?.name}
                      </option>
                    )
                  )}
                </select>
                <img
                  src={dropdown.src}
                  className="dropdown-icon"
                  alt="dropdown"
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name={`deliveryAddress.state`}
                  onChange={async (e: any) => {
                    formik.handleChange(e);
                    await DeliverygetCities(
                      e.target.value,
                      formik.values?.deliveryAddress?.country
                    );
                    formik.setFieldValue(`deliveryAddress.city`, '');
                  }}
                  value={formik.values.deliveryAddress.state}
                  required
                >
                  <option value="">Select</option>
                  {Deliverystates?.map((item: any, index: number) => (
                    <option key={index} value={item?.name}>
                      {item?.name}
                    </option>
                  ))}
                </select>
                <img
                  src={dropdown.src}
                  className="dropdown-icon"
                  alt="dropdown"
                />
              </div>
            </div>
          </div>
          <div className="row my-4 mx-2 align-items-center">
            <div className="col-md-3"></div>
            <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name={`deliveryAddress.city`}
                  onChange={formik.handleChange}
                  value={formik.values.deliveryAddress.city}
                  required
                >
                  <option value="">Select</option>
                  {Deliverycities?.map((item: any, index: number) => (
                    <option key={index} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <img
                  src={dropdown.src}
                  className="dropdown-icon"
                  alt="dropdown"
                />
              </div>
            </div>

            <div className="col-md-4">
              <input
                type="text"
                id="zipCode"
                className="form-control"
                placeholder="22002"
                value={formik.values.deliveryAddress?.zipCode}
                name={`deliveryAddress.zipCode`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
            </div>
            <div className="row my-4 mx-2 align-items-center">
              <div className="col-md-3"></div>

              <div className="col-md-4">
                <input
                  type="text"
                  id="phone"
                  className="form-control"
                  placeholder="Phone Number"
                  value={formik.values.deliveryAddress?.phone}
                  name={`deliveryAddress.phone`}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  required
                />
              </div>
            </div>
          </div>
          <div className="container">
            <div className="row my-4 mx-2 justify-content-center"></div>
          </div>

          <div className="row mt-8 align-items-center my-4 mx-2">
            <div className="col-3">
              <label htmlFor="price" className="col-form-label">
                Shipment Date
              </label>
            </div>
            <div className="col-4">
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                name="pickupDate"
                className="cursor-pointer mt-1 ship-dropdown"
                value={formik.values.pickupDate}
                onChange={formik.handleChange}
                required
              />
            </div>
          </div>
          <div className="mt-5 mb-10 d-flex justify-content-center">
            <button
              type="submit"
              className="btn btn-outline-dark"
              disabled={loading}
            >
              {!loading ? (
                'Proceed'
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
      </form>
    </div>
  );
};

export default ViewRaiseRFQ;
