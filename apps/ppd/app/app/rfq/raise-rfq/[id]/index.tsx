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

const validationSchema = Yup.object().shape({
  // Define validation rules for your form fields here
  // Example:
  pickupAddress: Yup.string().required('Pick Up Address is required'),
  city: Yup.string().required('City is required'),
  country: Yup.string().required('Country is required'),
  state: Yup.string().required('State is required'),
  // deliveryAddress: Yup.string().required('Delivery Address is required'),
  // reg_date: Yup.date().required('Shipment Date is required'),
});

const ViewRaiseRFQ = (props: any) => {
  const { params } = props;
  const [date, setDate] = useState(moment().toDate());
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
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
  };

  const getCities = async (e: any, country: string) => {
    const raw = {
      country: country,
      state: e.target.value,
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

  const handleNavigate = () => {
    router.push('/app/carrier');
  };

  const formik = useFormik({
    initialValues: {
      // Define initial values for your form fields here
      // Example:
      pickupAddress:
        acceptedData?.viewOrderHistory?.data?.pickupAddress?.addressLine1 || '',
      city: acceptedData?.viewOrderHistory?.data?.pickupAddress?.city || '',
      country:
        acceptedData?.viewOrderHistory?.data?.pickupAddress?.country || '',
      state: acceptedData?.viewOrderHistory?.data?.pickupAddress?.state || '',
      // deliveryAddress: '',
      // reg_date: moment().toDate(),
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      // Handle form submission here
      // console.log('Form submitted:', values);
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

            {/*  Pick Up Address */}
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
                  value={formik.values.pickupAddress}
                  name="pickupAddress"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {formik.touched.pickupAddress &&
                typeof formik.errors.pickupAddress === 'string' ? (
                  <div className="text-danger">
                    {formik.errors.pickupAddress}
                  </div>
                ) : null}
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  id="inputProductName"
                  className="form-control"
                  placeholder="Nevada Store"
                  defaultValue={
                    acceptedData?.viewOrderHistory?.data?.pickupAddress
                      ?.addressLine2
                  }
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
                  >
                    <option value="">Select</option>
                    {countriesAndStates?.map((item: any) => (
                      <option key={item?.id} value={item?.name}>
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
                    onChange={(e: any) => {
                      formik.handleChange(e);
                      getCities(e, formik.values.country);
                    }}
                    value={formik.values.state}
                  >
                    <option value="">Select</option>
                    {states?.map((item: any) => (
                      <option key={item?.id} value={item?.name}>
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
                    {cities?.map((item: any) => (
                      <option key={item?.id} value={item}>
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
                  id="inputProductName"
                  className="form-control"
                  placeholder="22002"
                  defaultValue={
                    acceptedData?.viewOrderHistory?.data?.pickupAddress?.pincode
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-5">
            <label htmlFor="textarea-input" className="form-big-label mb-3">
              Package Dimension/Weight
            </label>

            {/* Dimension */}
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
                          defaultValue={items?.length}
                        />
                        <span className="form-label-custom me-2">W</span>
                        <input
                          type="text"
                          id="quantity"
                          className="form-control custom-input w-50 me-2"
                          name="width"
                          defaultValue={items?.width}
                        />
                        <span className="form-label-custom me-2">H</span>
                        <input
                          type="text"
                          id="quantity"
                          className="form-control custom-input w-50 me-2"
                          name="height"
                          defaultValue={items?.height}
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
                          defaultValue={items?.weight}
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
                          name="no_of_box"
                          defaultValue={items?.boxCount}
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
            </div>
            {/* Dimension ends*/}
          </div>

          <div className="mt-2">
            <p className="fw-bold">Please fill the below required details:</p>
          </div>
          {/* Delivery Address */}
          <div className="container">
            {acceptedData?.viewOrderHistory?.data?.deliveryAddress?.map(
              (items: any, index: number) => (
                <div
                  className="row my-4 mx-2 justify-content-center"
                  key={index}
                >
                  <div className="d-flex">
                    <input
                      type="radio"
                      name="address"
                      id="address3"
                      value="address3"
                      className="me-2 form-input-check"
                    />
                    <label htmlFor="address3" className="col-form-label mb-0">
                      {items?.addressLine1}, {items?.addressLine2},{' '}
                      {items?.city}, {items?.state}, {items?.country},{' '}
                      {items?.pincode}
                    </label>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Shipment Date */}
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
          {/* TODO: Make it as Submit button */}
          <div className="mt-5 mb-10 d-flex justify-content-center">
            <button type="submit" className="btn btn-outline-dark">
              Proceed
            </button>
          </div>
          {/* TODO: Make it as Submit button */}
        </div>
      </form>
    </div>
  );
};

export default ViewRaiseRFQ;
