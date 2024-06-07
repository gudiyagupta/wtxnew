'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import deleteIcon from '../../../../../assets/deleteIcon.png';
import copyIcon from '../../../../../assets/copyIcon.png';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import datepickerImage from '../../../../../assets/datepicker.png';
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../../assets/dropdown.png';
import { useQuery } from '@apollo/client';
import { VIEW_RFQ_ORDER_HISTORY } from '../../../../../graphql/queries/index';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Spinner } from '@wtx/shared/ui';

const validationSchema = Yup.object().shape({
  addressLine1: Yup.string().required('Address 1 is required'),
  addressLine2: Yup.string().required('Address 2 is required'),
  city: Yup.string().required('City is required'),
  country: Yup.string().required('Country is required'),
  state: Yup.string().required('State is required'),
  pincode: Yup.string().required('Pincode is required'),
  length: Yup.string().required('Length is required'),
  width: Yup.string().required('Width is required'),
  height: Yup.string().required('Height is required'),
  weight: Yup.string().required('Weight is required'),
  boxCount: Yup.string().required('Box Count is required'),
  deliveryAddress: Yup.string().required('Select atleast 1 address'),
});

const ViewRaiseRFQ = (props: any) => {
  const { params } = props;
  const [date, setDate] = useState(moment().toDate());
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [country, setCountry] = useState<any>('');
  const [states, setStates] = useState<any>([]);
  const [state, setState] = useState<any>('');
  const [cities, setCities] = useState<any>([]);

  const [length, setLength] = useState<number>(0);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [boxCount, setBoxCount] = useState<number>(0);
  const [weight, setWeight] = useState<number>(0);

  const router = useRouter();
  const { id } = useParams();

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

  const {
    data: acceptedData,
    loading: isLoading,
    error: isError,
  } = useQuery(VIEW_RFQ_ORDER_HISTORY, {
    variables: {
      viewOrderHistoryId: id,
    },
    errorPolicy: 'all',
  });

  useEffect(() => {
    if (acceptedData) {
      const filteredCountry = countriesAndStates.find(
        (country: any) =>
          country?.iso3 ===
          acceptedData?.viewOrderHistory?.data?.pickupAddress?.country
      );

      if (filteredCountry) {
        const filteredState = filteredCountry.states.find(
          (state: any) =>
            state.state_code ===
            acceptedData?.viewOrderHistory?.data?.pickupAddress?.state
        );

        setCountry(filteredCountry.name);
        setStates(filteredCountry.states);
        setState(filteredState.name);

        const fetchCities = async () => {
          const raw = {
            country: filteredCountry.name,
            state: filteredState.name,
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
            console.error('Error:', error);
          }
        };

        fetchCities();
      }
    }
  }, [acceptedData, countriesAndStates]);

  useEffect(() => {
    acceptedData?.viewOrderHistory?.data?.packageDimensions?.map(
      (item: any) => {
        setLength(item?.length);
        setWidth(item?.width);
        setHeight(item?.height);
        setBoxCount(item?.boxCount);
        setWeight(item?.weight);
      }
    );
  }, []);

  const handleNavigate = () => {
    router.push('/app/carrier');
  };

  const formik = useFormik({
    initialValues: {
      addressLine1:
        acceptedData?.viewOrderHistory?.data?.pickupAddress?.addressLine1 || '',
      addressLine2:
        acceptedData?.viewOrderHistory?.data?.pickupAddress?.addressLine2 || '',
      city: acceptedData?.viewOrderHistory?.data?.pickupAddress?.city || '',
      country: country || '',
      state: state || '',
      pincode:
        acceptedData?.viewOrderHistory?.data?.pickupAddress?.pincode || '',
      length: length,
      width: width,
      height: height,
      weight: weight,
      boxCount: boxCount,
      deliveryAddress: '',
      shipmentDate: date,
      phone: acceptedData?.viewOrderHistory?.data?.pickupAddress?.pincode,
      latitude: acceptedData?.viewOrderHistory?.data?.pickupAddress?.latitude,
      longitude: acceptedData?.viewOrderHistory?.data?.pickupAddress?.longitude,
      measurementUnit:
        acceptedData?.viewOrderHistory?.data?.pickupAddress?.measurementUnit,
      unit: acceptedData?.viewOrderHistory?.data?.pickupAddress?.unit,
    },
    validationSchema: validationSchema,
    enableReinitialize: true,
    onSubmit: (values: any) => {
      const data = JSON.stringify(values);
      window?.localStorage?.setItem('shipmentDetails', data);
      handleNavigate();
    },
  });

  return (
    <Spinner show={isLoading}>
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
                    id="inputProductName"
                    className="form-control"
                    placeholder="Nevada Store"
                    name="addressLine2"
                    value={formik.values.addressLine2}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.addressLine2 &&
                  typeof formik.errors.addressLine2 === 'string' ? (
                    <div className="text-danger">
                      {formik.errors.addressLine2}
                    </div>
                  ) : null}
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
                </div>

                <div className="col-md-4">
                  <input
                    type="text"
                    id="pincode"
                    className="form-control"
                    placeholder="22002"
                    value={formik.values.pincode}
                    name="pincode"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.pincode &&
                  typeof formik.errors.pincode === 'string' ? (
                    <div className="text-danger">{formik.errors.pincode}</div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="textarea-input" className="form-big-label mb-3">
                Package Dimension/Weight
              </label>

              <div className="container p-0 m-0 mt-2">
                {acceptedData?.viewOrderHistory?.data?.packageDimensions?.map(
                  (items: any, index: number) => (
                    <div className="row p-0 m-0" key={index}>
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
                          />

                          <div className="custom-select-dropdown w-50">
                            <select
                              className="form-control"
                              name="unit"
                              defaultValue={items?.unit}
                            >
                              <option value="1">CM</option>
                              <option value="2">TONS</option>
                              <option value="3">METRICS</option>
                              <option value="4">KG</option>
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
                          />

                          <div className="custom-select-dropdown w-50">
                            <select
                              className="form-control"
                              name="weight_unit"
                              defaultValue={items?.unit}
                            >
                              <option value="1">CM</option>
                              <option value="2">TONS</option>
                              <option value="3">METRICS</option>
                              <option value="4">KG</option>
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
                            <span className="form-label-required">*</span># of
                            Boxes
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
                          />

                          <div>
                            <img
                              src={deleteIcon?.src}
                              className="deleteIcon"
                              alt="delete_icon"
                              width={24}
                              height={24}
                            />
                            <img
                              className="copyIcon ms-3"
                              src={copyIcon?.src}
                              alt="copy_icon"
                              width={24}
                              height={24}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                )}
                <div className="mt-4 ps-2">
                  {formik.touched.length &&
                  typeof formik.errors.length === 'string' ? (
                    <div className="text-danger">{formik.errors.length}</div>
                  ) : null}

                  {formik.touched.width &&
                  typeof formik.errors.width === 'string' ? (
                    <div className="text-danger">{formik.errors.width}</div>
                  ) : null}

                  {formik.touched.height &&
                  typeof formik.errors.height === 'string' ? (
                    <div className="text-danger">{formik.errors.height}</div>
                  ) : null}

                  {formik.touched.weight &&
                  typeof formik.errors.weight === 'string' ? (
                    <div className="text-danger">{formik.errors.weight}</div>
                  ) : null}

                  {formik.touched.boxCount &&
                  typeof formik.errors.boxCount === 'string' ? (
                    <div className="text-danger">{formik.errors.boxCount}</div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-2">
              <p className="fw-bold">Please fill the below required details:</p>
            </div>
            <div className="container">
              {acceptedData?.viewOrderHistory?.data?.deliveryAddress?.map(
                (items: any, index: number) => (
                  <div
                    className="row my-4 mx-2 justify-content-center"
                    key={index}
                  >
                    <div className="d-flex ">
                      <input
                        type="radio"
                        name="deliveryAddress"
                        id="deliveryAddress"
                        value={`${items?.addressLine1}, ${items?.addressLine2}, ${items?.city}, ${items?.state}, ${items?.country}, ${items?.pincode}`}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        checked={formik.values.deliveryAddress}
                      />

                      <label
                        htmlFor="address3"
                        className="col-form-label mb-0 ps-3"
                      >
                        {items?.addressLine1}, {items?.addressLine2},{' '}
                        {items?.city}, {items?.state}, {items?.country},{' '}
                        {items?.pincode}
                      </label>
                    </div>
                  </div>
                )
              )}

              {formik.touched.deliveryAddress &&
              typeof formik.errors.deliveryAddress === 'string' ? (
                <div className="text-danger ps-8">
                  {formik.errors.deliveryAddress}
                </div>
              ) : null}
            </div>

            <div className="row mt-8 align-items-center my-4 mx-2">
              <div className="col-3">
                <label htmlFor="price" className="col-form-label">
                  Shipment Date
                </label>
              </div>
              <div className="col-4">
                <DatePicker
                  showIcon
                  maxDate={moment().toDate()}
                  name="reg_date"
                  icon={
                    <img
                      src={datepickerImage.src}
                      alt="datepicker"
                      className="cursor-pointer mt-1"
                    />
                  }
                  value={moment(date).format('l')}
                  onChange={(e: any) => setDate(e)}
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
    </Spinner>
  );
};

export default ViewRaiseRFQ;
