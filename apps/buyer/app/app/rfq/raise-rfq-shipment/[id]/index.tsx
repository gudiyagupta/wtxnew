'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../../assets/dropdown.png';
import { useFormik } from 'formik';
const ViewRaiseRFQ = (props: any) => {
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cDeliveryountriesAndStates, setDeliveryCountriesAndStates] =
    useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [Deliverystates, setDeliverystates] = useState<any>([]);
  const [Deliverycities, setDeliverycities] = useState<any>([]);
  const { id } = useParams();
  const router = useRouter();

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
      phone: '',
      latitude: '',
      longitude: '',
      deliveryAddress: {
        addressLine1: '',
        addressLine2: '',
        country: '',
        state: '',
        zipCode: '',
      },
      pickupDate: '',
      length: '',
      width: '',
      height: '',
      weight: '',
      boxCount: '',
      measurementUnit: '',
      unit: '',
    },
    onSubmit: (values: any) => {
      const data = JSON.stringify(values);
      window?.localStorage?.setItem('BuyerShipmentDetails', data);
      handleNavigate();
    },
  });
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
                  id="inputProductName"
                  className="form-control"
                  placeholder="2 Street"
                  name="addressLine1"
                  value={formik.values.addressLine1}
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
                  name="addressLine2"
                  value={formik.values.addressLine2}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  required
                />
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
                    required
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
                </div>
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
                  required
                />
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
                  required
                />
              </div>
            </div>
          </div>

          <div className="mb-5">
            <label htmlFor="textarea-input" className="form-big-label mb-3">
              Package Dimension/Weight
            </label>

            <div className="container p-0 m-0 mt-2">
              <div className="row p-0 m-0">
                <div className="col-12 col-sm-6 m-0 p-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">
                      <span className="form-label-required">*</span>
                      Dimension (L x W x H Per Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <span className="form-label-custom me-2">L</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="length"
                      value={formik.values.length}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      required
                    />

                    <span className="form-label-custom me-2">W</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="width"
                      value={formik.values.width}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      required
                    />

                    <span className="form-label-custom me-2">H</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="height"
                      value={formik.values.height}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      required
                    />

                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="unit"
                        value={formik.values.unit}
                        onChange={formik.handleChange}
                        required
                      >
                        <option value="">Select</option>
                        <option value="ounce">OUNCE</option>
                        <option value="pound">POUND</option>
                        <option value="gram">GRAM</option>
                        <option value="kilogram">KG</option>
                      </select>

                      <img
                        src={dropdown.src}
                        className="dropdown-icon"
                        alt="dropdown"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span>
                      Weight(Per Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 ms-2 me-2"
                      name="weight"
                      value={formik.values.weight}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      required
                    />

                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="measurementUnit"
                        value={formik.values.measurementUnit}
                        onChange={formik.handleChange}
                      >
                        <option value="">Select</option>
                        <option value="centimeter">CM</option>
                        <option value="inch">INCH</option>
                      </select>
                      <img
                        src={dropdown.src}
                        className="dropdown-icon"
                        alt="dropdown"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span># of Boxes
                    </span>
                  </label>
                  <div className="d-flex align-items-center justify-content-between">
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 ms-2"
                      name="boxCount"
                      value={formik.values.boxCount}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      required
                    />

                    <div>
                      {/* <img
                        src={deleteIcon?.src}
                        className="deleteIcon"
                        alt="delete_icon"
                        width={24}
                        height={24}
                      /> */}
                      {/* <img
                        className="copyIcon ms-3"
                        src={copyIcon?.src}
                        alt="copy_icon"
                        width={24}
                        height={24}
                      /> */}
                    </div>
                  </div>
                </div>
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
                id="inputProductName"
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
                required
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
            <button type="submit" className="btn btn-outline-dark">
              Proceed
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ViewRaiseRFQ;
