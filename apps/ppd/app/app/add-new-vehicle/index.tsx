'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import dropdown from '../../../assets/dropdown.png'
import datepickerImage from '../../../assets/datepicker.png';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import addVehicleValidation from '../../../validations/addVehicelValidation';

const AddNewVehicle = (props: any) => {
  const { params } = props;
  const [isLoading, setIsLoading] = useState(false);

  // Upload vehicle documents & images
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        newState.push(temp);
        toast.success('Uploaded');
        console.log('upload', newState);
        setFieldValue(type, newState);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  const router = useRouter();
  return (
    <div className="table-tabs rounded rf-det-container position-relative">
      <div className="d-flex justify-content-between detail-top-box2">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">New Vehicle</h5>
        </div>
      </div>
      <Formik
        initialValues={{
          type: '',
          maker: '',
          model: '',
          number: '',
          fuel_type: '',
          reg_date: '',
          capacity: '',
          rate: '',
          documents: [],
          images: [],
        }}
        enableReinitialize
        validationSchema={addVehicleValidation}
        onSubmit={(values) => {
          console.log('values', values);
          toast.success('Vehicle Added successfully!');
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
                  <div className="col-lg-6">
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Vehicle Type</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="type"
                          onChange={handleChange}
                          value={values.type}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">Vehicle1</option>
                          <option value="V2">Vehicle2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.type && touched.type && errors.type && (
                        <p className="text-danger">{errors?.type}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Vehicle Maker</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="maker"
                          onChange={handleChange}
                          value={values.maker}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">Vehicle1</option>
                          <option value="V2">Vehicle2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>
                      {errors.maker && touched.maker && errors.maker && (
                        <p className="text-danger">{errors?.maker}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Vehicle Model</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="model"
                          onChange={handleChange}
                          value={values.model}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">Vehicle1</option>
                          <option value="V2">Vehicle2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>
                      {errors.model && touched.model && errors.model && (
                        <p className="text-danger">{errors?.model}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Vehicle Number
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="number"
                        className="form-control custom-input"
                        name="number"
                        onChange={handleChange}
                        value={values.number}
                      />
                      {errors.number && touched.number && errors.number && (
                        <p className="text-danger">{errors?.number}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Fuel Type</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="fuel_type"
                          onChange={handleChange}
                          value={values.fuel_type}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">Vehicle1</option>
                          <option value="V2">Vehicle2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>
                      {errors.fuel_type &&
                        touched.fuel_type &&
                        errors.fuel_type && (
                          <p className="text-danger">{errors?.fuel_type}</p>
                        )}
                    </div>
                    <div className="mb-3 add-vehicle">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Registration Date
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div>
                        <DatePicker
                          showIcon
                          maxDate={moment().toDate()}
                          name="reg_date"
                          icon={
                            <img src={datepickerImage.src} alt='datepicker' />
                            // <svg
                            //   xmlns="http://www.w3.org/2000/svg"
                            //   width="1em"
                            //   height="1em"
                            //   viewBox="0 0 48 48"
                            // >
                            //   <mask id="ipSApplication0">
                            //     <g
                            //       fill="none"
                            //       stroke="#fff"
                            //       strokeLinejoin="round"
                            //       strokeWidth="4"
                            //     >
                            //       <path
                            //         strokeLinecap="round"
                            //         d="M40.04 22v20h-32V22"
                            //       ></path>
                            //       <path
                            //         fill="#fff"
                            //         d="M5.842 13.777C4.312 17.737 7.263 22 11.51 22c3.314 0 6.019-2.686 6.019-6a6 6 0 0 0 6 6h1.018a6 6 0 0 0 6-6c0 3.314 2.706 6 6.02 6c4.248 0 7.201-4.265 5.67-8.228L39.234 6H8.845l-3.003 7.777Z"
                            //       ></path>
                            //     </g>
                            //   </mask>
                            //   <path
                            //     fill="currentColor"
                            //     d="M0 0h48v48H0z"
                            //     mask="url(#ipSApplication0)"
                            //   ></path>
                            // </svg>
                          }
                          // selected={startDate}
                          value={
                            values.reg_date
                              ? moment(values.reg_date).format('l')
                              : ''
                          }
                          onChange={(e: any) => setFieldValue('reg_date', e)}
                        />
                      </div>
                      {errors.reg_date &&
                        touched.reg_date &&
                        errors.reg_date && (
                          <p className="text-danger">{errors?.reg_date}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Capacity</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="capacity"
                          onChange={handleChange}
                          value={values.capacity}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">Vehicle1</option>
                          <option value="V2">Vehicle2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.capacity &&
                        touched.capacity &&
                        errors.capacity && (
                          <p className="text-danger">{errors?.capacity}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Rate/KM</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="rate"
                          onChange={handleChange}
                          value={values.rate}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">Vehicle1</option>
                          <option value="V2">Vehicle2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.rate && touched.rate && errors.rate && (
                        <p className="text-danger">{errors?.rate}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Vehicle Documents
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="d-flex gap-2 cursor-pointer flex-wrap">
                        <input
                          id={'idx_reg'}
                          type="file"
                          disabled={isLoading}
                          style={{ display: 'none' }}
                          accept=".png, .jpeg,.pdf"
                          onChange={(e) =>
                            handleUploadDocx(
                              e,
                              values.documents,
                              setFieldValue,
                              'documents'
                            )
                          }
                        />
                        {values?.documents?.length < 3 && (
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
                              <i className="fs-5 pe-1 bi bi-upload" />{' '}
                            </strong>
                          </label>
                        )}
                        {values?.documents?.length < 3 && (
                          <label
                            htmlFor={'idx_reg'}
                            style={{ cursor: 'pointer' }}
                            className="bg-white d-block w-100"
                          >
                            <p className="upload-text">Upload</p>
                          </label>
                        )}
                        {values?.documents?.map((media: any, i: any) => (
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
                                      values?.documents?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFieldValue('documents', updatedMedias);
                                  }}
                                ></i>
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
                                      values?.documents?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFieldValue('documents', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {errors.documents &&
                        touched.documents &&
                        errors.documents && (
                          <p className="text-danger">{errors?.documents}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Vehicle Images
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="d-flex gap-2 cursor-pointer flex-wrap">
                        <input
                          id={'idx_image'}
                          type="file"
                          disabled={isLoading}
                          style={{ display: 'none' }}
                          accept=".png, .jpeg,.pdf"
                          onChange={(e) =>
                            handleUploadDocx(
                              e,
                              values.images,
                              setFieldValue,
                              'images'
                            )
                          }
                        />
                        {values?.images?.length < 3 && (
                          <label
                            htmlFor={'idx_image'}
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
                              <i className="fs-5 pe-1 bi bi-upload" />{' '}
                            </strong>
                          </label>
                        )}
                        {values?.images?.length < 3 && (
                          <label
                            htmlFor={'idx_image'}
                            style={{ cursor: 'pointer' }}
                            className="bg-white d-block w-100"
                          >
                            <p className="upload-text">Upload</p>
                          </label>
                        )}

                        {values?.images?.map((media: any, i: any) => (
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
                                      values?.images?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFieldValue('images', updatedMedias);
                                  }}
                                ></i>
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
                                      values?.images?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFieldValue('images', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {errors.images && touched.images && errors.images && (
                        <p className="text-danger">{errors?.images}</p>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-absol"
                  style={{ background: '#183B59' }}
                >
                  Save
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default AddNewVehicle;
