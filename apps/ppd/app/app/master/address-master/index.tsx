'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import countriesList from '../../../../data/countries.json';
import addressMasterValidation from '../../../../validations/addressMaster';
import dropdown from '../../../../assets/dropdown.png';

const AddressMaster = (props: any) => {
  const [checked, setChecked] = useState(false);
  const [initialValues, setInitialValues] = useState({
    country: '',
    address_line: '',
    state: '',
    city: '',
    zip_code: '',
    country1: '',
    address_line1: '',
    state1: '',
    city1: '',
    zip_code1: '',
  });
  const router = useRouter();
  const [screenWidth, setScreenWidth] = useState<number>(0);

  useEffect(() => {
    setScreenWidth(window.innerWidth);
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="table-tabs rounded rf-det-container position-relative p-0">
      <div className="d-flex justify-content-between address_master" >
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
          
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button">Address Master</h5>
        </div>
      </div>
      <hr/>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={addressMasterValidation}
        onSubmit={(values) => {
          console.log('values', values);
          toast.success('Added Sucessfully!');
          // handleLoginSubmit(values);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          handleSubmit,
          isValid,
          dirty,
          /* and other goodies */
        }) => (
          <>
            <form onSubmit={handleSubmit}>
              
              <div className="container mt-5">
                <div className="row">
                 
                  <div className={`${screenWidth > 998 ? `col-lg-6 border-in-between` : `col-lg-6` }`}>
                    <h2 className="address_type_title">Shipping Address</h2>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Country</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="country"
                          onChange={(e) => {
                            handleChange(e);
                            checked &&
                              setFieldValue('country1', e.target.value);
                          }}
                          // onBlur={handleBlur}
                          value={values.country}
                          required
                        >
                          <option value="">Select</option>
                          {countriesList?.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.country && touched.country && errors.country && (
                        <p className="text-danger">{errors?.country}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Address Line</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="address_line"
                        className="form-control custom-input"
                        name="address_line"
                        onChange={(e) => {
                          handleChange(e);
                          checked &&
                            setFieldValue('address_line1', e.target.value);
                        }}
                        value={values.address_line}
                      />
                      {errors.address_line &&
                        touched.address_line &&
                        errors.address_line && (
                          <p className="text-danger">{errors?.address_line}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Province/State
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="state"
                        className="form-control custom-input"
                        name="state"
                        onChange={(e) => {
                          handleChange(e);
                          checked && setFieldValue('state1', e.target.value);
                        }}
                        value={values.state}
                      />
                      {errors.state && touched.state && errors.state && (
                        <p className="text-danger">{errors?.state}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">City</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="city"
                        className="form-control custom-input"
                        name="city"
                        onChange={(e) => {
                          handleChange(e);
                          checked && setFieldValue('city1', e.target.value);
                        }}
                        value={values.city}
                      />
                      {errors.city && touched.city && errors.city && (
                        <p className="text-danger">{errors?.city}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Zip/Postal Code
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="zip_code"
                        className="form-control custom-input"
                        name="zip_code"
                        onChange={(e) => {
                          handleChange(e);
                          checked && setFieldValue('zip_code1', e.target.value);
                        }}
                        value={values.zip_code}
                      />
                      {errors.zip_code &&
                        touched.zip_code &&
                        errors.zip_code && (
                          <p className="text-danger">{errors?.zip_code}</p>
                        )}
                    </div>
                  </div>

                  <div
                    className="col-lg-6 border-in-between"
                    style={{ borderRight: 'none' }}
                  >
                    <div className="d-flex justify-content-between">
                      <h2 className="address_type_title">Billing Address</h2>
                      <div className="form-check freight-check d-flex align-items-center mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          onChange={() => {
                            if (!checked) {
                              setInitialValues({
                                ...values,
                                country1: values?.country,
                                address_line1: values?.address_line,
                                city1: values?.city,
                                state1: values?.state,
                                zip_code1: values?.zip_code,
                              });
                            } else {
                              setInitialValues({
                                ...values,
                                country1: '',
                                address_line1: '',
                                city1: '',
                                state1: '',
                                zip_code1: '',
                              });
                            }
                            setChecked(!checked);
                          }}
                          value=""
                          id="flexCheckChecked"
                          checked={checked}
                        />
                        <h5 className="address_type_label">
                          Same as shipping address
                        </h5>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Country</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="country1"
                          onChange={handleChange}
                          // onBlur={handleBlur}
                          value={values.country1}
                          required
                        >
                          <option value="">Select</option>
                          {countriesList?.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.country1 &&
                        touched.country1 &&
                        errors.country1 && (
                          <p className="text-danger">{errors?.country1}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Address Line</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="address_line1"
                        className="form-control custom-input"
                        name="address_line1"
                        onChange={handleChange}
                        value={values.address_line1}
                      />
                      {errors.address_line1 &&
                        touched.address_line1 &&
                        errors.address_line1 && (
                          <p className="text-danger">{errors?.address_line1}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Province/State
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="state1"
                        className="form-control custom-input"
                        name="state1"
                        onChange={handleChange}
                        value={values.state1}
                      />
                      {errors.state1 && touched.state1 && errors.state1 && (
                        <p className="text-danger">{errors?.state1}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">City</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="city1"
                        className="form-control custom-input"
                        name="city1"
                        onChange={handleChange}
                        value={values.city1}
                      />
                      {errors.city1 && touched.city1 && errors.city1 && (
                        <p className="text-danger">{errors?.city1}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Zip/Postal Code
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="zip_code1"
                        className="form-control custom-input"
                        name="zip_code1"
                        onChange={handleChange}
                        value={values.zip_code1}
                      />
                      {errors.zip_code1 &&
                        touched.zip_code1 &&
                        errors.zip_code1 && (
                          <p className="text-danger">{errors?.zip_code1}</p>
                        )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    router.push('/app/master/saved-bank-details');
                  }}
                  className="btn-absol1"
                >
                  Next
                </button>
                <button
                  type="submit"
                  className="btn-absol"
                  style={{ background: '#183B59' }}
                >
                  Update
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default AddressMaster;
