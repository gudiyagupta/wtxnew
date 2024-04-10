'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import PhoneInput from 'react-phone-number-input';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import addDriverValidation from '../../../validations/addDriverValidation';
import dropdown from '../../../assets/dropdown.png';

const AddNewDriverControl = (props: any) => {
  const { params } = props;
  const [isLoading, setIsLoading] = useState(false);
  const [license, setLicense] = useState<any>([]);
  const [profilePhoto, setProfilePhoto] = useState<any>([]);

  const handleUploadImg = async (
    e: React.ChangeEvent<HTMLInputElement>,
    state: any,
    setState: any
  ) => {
    const toastId = toast.loading('Uploading...');
    try {
      e.preventDefault();
      if (e.target.files) {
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

        const newState = [...state];
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;

        newState.push(temp);
        setState(newState);
        toast.success('Uploaded');
      }
    } catch (error) {
      toast.error('Failed to Uploaded.Try Again !');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleRemoveImage = (url: any, setState: any) => {
    setState((prev: any) => prev.filter((item: any) => item?.url !== url));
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
          <h5 className="back-button m-0">New Driver</h5>
        </div>
      </div>
      <Formik
        initialValues={{
          full_name: '',
          last_name: '',
          email: '',
          mobile_number: '',
          country: '',
          state: '',
          city: '',
          date_of_birth: '',
          experience: '',
          license_number: '',
          license: license,
          profile_photo: profilePhoto,
        }}
        enableReinitialize
        validationSchema={addDriverValidation}
        onSubmit={(values) => {
          console.log('values', values);
          toast.success('Driver Added successfully!');
          router.push('/app/drivers');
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
                  <div className="col-lg-4">
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Full Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="full_name"
                        className="form-control custom-input"
                        name="full_name"
                        onChange={handleChange}
                        value={values.full_name}
                        required
                      />
                      {errors.full_name &&
                        touched.full_name &&
                        errors.full_name && (
                          <p className="text-danger">{errors?.full_name}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Last Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="last_name"
                        className="form-control custom-input"
                        name="last_name"
                        onChange={handleChange}
                        value={values.last_name}
                        required
                      />
                      {errors.last_name &&
                        touched.last_name &&
                        errors.last_name && (
                          <p className="text-danger">{errors?.last_name}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Email</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        className="form-control custom-input"
                        name="email"
                        onChange={handleChange}
                        value={values.email}
                        required
                      />
                      {errors.email && touched.email && errors.email && (
                        <p className="text-danger">{errors?.email}</p>
                      )}
                    </div>
                    <div className="mb-4 col-lg-12 d-flex custom-pinput">
                      <div className="w-100">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Mobile Number
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <PhoneInput
                          name="mobile_number"
                          defaultCountry="US"
                          placeholder="Eg. 9999065439"
                          value={values.mobile_number}
                          onChange={(e) => setFieldValue('mobile_number', e)}
                        />
                        {errors.mobile_number &&
                          touched.mobile_number &&
                          errors.mobile_number && (
                            <p className="text-danger">
                              {errors?.mobile_number}
                            </p>
                          )}
                        {/* {values?.mobile_number?.length >= 8 &&
                          values?.mobile_number?.length <= 13 && (
                            <p className="text-danger">
                              Mobile Number not verified!
                            </p>
                          )} */}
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
                          name="country"
                          onChange={handleChange}
                          value={values.country}
                          required
                        >
                          <option value="">Select</option>
                          <option value="V1">USA</option>
                          <option value="V2">India</option>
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
                        <span className="form-label-custom">State</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="state"
                          onChange={handleChange}
                          value={values.state}
                        >
                          <option value="">Select</option>
                          <option value="V1">California</option>
                          <option value="V2">Brampton</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.state && touched.state && errors.state && (
                        <p className="text-danger">{errors?.state}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">City</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="city"
                          onChange={handleChange}
                          value={values.city}
                        >
                          <option value="">Select</option>
                          <option value="V1">X</option>
                          <option value="V2">Y</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>
                      {errors.city && touched.city && errors.city && (
                        <p className="text-danger">{errors?.city}</p>
                      )}
                    </div>
                    <div className="mb-3 add-vehicle">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Date of birth</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div>
                        <DatePicker
                          showIcon
                          maxDate={moment().toDate()}
                          name="date_of_birth"
                          icon={
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="1em"
                              height="1em"
                              viewBox="0 0 48 48"
                            >
                              <mask id="ipSApplication0">
                                <g
                                  fill="none"
                                  stroke="#fff"
                                  strokeLinejoin="round"
                                  strokeWidth="4"
                                >
                                  <path
                                    strokeLinecap="round"
                                    d="M40.04 22v20h-32V22"
                                  ></path>
                                  <path
                                    fill="#fff"
                                    d="M5.842 13.777C4.312 17.737 7.263 22 11.51 22c3.314 0 6.019-2.686 6.019-6a6 6 0 0 0 6 6h1.018a6 6 0 0 0 6-6c0 3.314 2.706 6 6.02 6c4.248 0 7.201-4.265 5.67-8.228L39.234 6H8.845l-3.003 7.777Z"
                                  ></path>
                                </g>
                              </mask>
                              <path
                                fill="currentColor"
                                d="M0 0h48v48H0z"
                                mask="url(#ipSApplication0)"
                              ></path>
                            </svg>
                          }
                          // selected={startDate}
                          value={
                            values.date_of_birth
                              ? moment(values.date_of_birth).format('l')
                              : ''
                          }
                          onChange={(e: any) =>
                            setFieldValue('date_of_birth', e)
                          }
                        />
                      </div>
                      {errors.date_of_birth &&
                        touched.date_of_birth &&
                        errors.date_of_birth && (
                          <p className="text-danger">{errors?.date_of_birth}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Experience (Years)
                        </span>
                      </label>
                      <input
                        type="text"
                        id="experience"
                        className="form-control custom-input"
                        name="experience"
                        onChange={handleChange}
                        value={values.experience}
                      />
                      {errors.experience &&
                        touched.experience &&
                        errors.experience && (
                          <p className="text-danger">{errors?.experience}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">License No</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="license_number"
                        className="form-control custom-input"
                        name="license_number"
                        onChange={handleChange}
                        value={values.license_number}
                        required
                      />
                      {errors.license_number &&
                        touched.license_number &&
                        errors.license_number && (
                          <p className="text-danger">
                            {errors?.license_number}
                          </p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">License</span>
                        <span className="form-label-required">*</span>
                      </label>
                    </div>
                    <div>
                      <input
                        name="image"
                        style={{ display: 'none' }}
                        className="form-control"
                        accept="image/*"
                        width={100}
                        type="file"
                        id="license"
                        onChange={(e) =>
                          handleUploadImg(e, license, setLicense)
                        }
                      />
                      <label
                        htmlFor="license"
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
                      <label
                        htmlFor="license"
                        style={{ cursor: 'pointer' }}
                        className="bg-white d-block w-100"
                      >
                        <p className="upload-text">Upload</p>
                      </label>
                      <div className="d-flex gap-2">
                        {license?.map((img: any, ind: any) => (
                          <div
                            key={img}
                            className="mx-2 position-relative mb-3"
                          >
                            <div className="d-flex gap-2">
                              <a href={img?.url} target="_blank">
                                <img
                                  alt="product_image"
                                  src={img?.url}
                                  height={100}
                                  width={160}
                                  style={{
                                    cursor: 'pointer',
                                    objectFit: 'cover',
                                    borderRadius: 7,
                                  }}
                                />
                              </a>
                              <i
                                className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                key={ind}
                                onClick={() =>
                                  handleRemoveImage(img?.url, setLicense)
                                }
                              ></i>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* {errors.license && touched.license && errors.license && (
                      <p className="text-danger">{license}</p>
                    )} */}

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Profile Photo</span>
                        <span className="form-label-required">*</span>
                      </label>
                    </div>
                    <div>
                      <input
                        name="profile_photo"
                        style={{ display: 'none' }}
                        className="form-control"
                        accept="image/*"
                        width={100}
                        type="file"
                        id="profile_photo"
                        onChange={(e) =>
                          handleUploadImg(e, profilePhoto, setProfilePhoto)
                        }
                      />
                      <label
                        htmlFor="profile_photo"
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
                      <label
                        htmlFor="profile_photo"
                        style={{ cursor: 'pointer' }}
                        className="bg-white d-block w-100"
                      >
                        <p className="upload-text">Upload</p>
                      </label>
                      <div className="d-flex gap-2">
                        {profilePhoto?.map((img: any, ind: any) => (
                          <div
                            key={img}
                            className="mx-2 position-relative mb-3"
                          >
                            <div className="d-flex gap-2">
                              <a href={img?.url} target="_blank">
                                <img
                                  alt="product_image"
                                  src={img?.url}
                                  height={100}
                                  width={160}
                                  style={{
                                    cursor: 'pointer',
                                    objectFit: 'cover',
                                    borderRadius: 7,
                                  }}
                                />
                              </a>
                              <i
                                className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                key={ind}
                                onClick={() =>
                                  handleRemoveImage(img?.url, setProfilePhoto)
                                }
                              ></i>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* {errors.profile_photo &&
                      touched.profile_photo &&
                      errors.profile_photo && (
                        <p className="text-danger">{errors?.profile_photo}</p>
                      )} */}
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

export default AddNewDriverControl;
