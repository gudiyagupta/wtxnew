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
import datepickerImage from '../../../assets/datepicker.png';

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
    let toastId;
    try {
      e.preventDefault();
      if (e.target.files && e.target.files.length > 0) {
        toastId = toast.loading('Uploading...');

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
          first_name: '',
          last_name: '',
          email: '',
          mobile_number: undefined,
          country: '',
          state: '',
          city: '',
          date_of_birth: '',
          experience: '',
          license_number: '',
          license: license,
          profile_photo: profilePhoto,
          password: '',
          address1: '',
          address2: '',
          vehicleType: '',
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
                  <div className="col-lg-5">
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">First Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="first_name"
                        className="form-control custom-input"
                        name="first_name"
                        onChange={handleChange}
                        value={values.first_name}
                        required
                      />
                      {errors.first_name &&
                        touched.first_name &&
                        errors.first_name && (
                          <p className="text-danger">{errors?.first_name}</p>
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
                          className="rounded"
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

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Address Line 1
                        </span>
                      </label>
                      <input
                        type="text"
                        id="address1"
                        className="form-control custom-input"
                        name="address1"
                        onChange={handleChange}
                        value={values.address1}
                        required
                      />
                      {errors.address1 &&
                        touched.address1 &&
                        errors.address1 && (
                          <p className="text-danger">{errors?.address1}</p>
                        )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Address Line 2
                        </span>
                      </label>
                      <input
                        type="text"
                        id="address2"
                        className="form-control custom-input"
                        name="address2"
                        onChange={handleChange}
                        value={values.address2}
                        required
                      />
                      {errors.address2 &&
                        touched.address2 &&
                        errors.address2 && (
                          <p className="text-danger">{errors?.address2}</p>
                        )}
                    </div>

                    <div className="mb-3 add-vehicle">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Date of birth</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="cursor-pointer">
                        <label className="w-100">
                          <DatePicker
                            showIcon
                            maxDate={moment().toDate()}
                            name="date_of_birth"
                            icon={
                              <img
                                src={datepickerImage.src}
                                alt="datepicker"
                                className="cursor-pointer"
                              />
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
                        </label>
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
                        <span className="form-label-custom">
                          License Number
                        </span>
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
                        className="bg-white d-block w-100 upload-cursor"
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
                        className="bg-white d-flex justify-content-center align-items-center upload_img"
                      >
                        <strong>
                          <i className="fs-5 pe-1 bi bi-upload" />{' '}
                        </strong>
                      </label>
                      <label
                        htmlFor="profile_photo"
                        className="bg-white d-block w-100 upload_cursor"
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
                                  className="displayed_img"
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
                  <div className="col-lg-5">
                    <div className="mb-10">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Vehicle Type</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="custom-select-dropdown">
                        <select
                          className="form-control"
                          name="vehicleType"
                          onChange={handleChange}
                          value={values.vehicleType}
                        >
                          <option value="">Select</option>
                          <option value="Vehicle1">Vehicle 1</option>
                          <option value="Vehicle2">Vehicle 2</option>
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>
                      {errors.vehicleType &&
                        touched.vehicleType &&
                        errors.vehicleType && (
                          <p className="text-danger">{errors?.vehicleType}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <h5>Credentials</h5>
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

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Password</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="password"
                        id="password"
                        className="form-control custom-input"
                        name="password"
                        onChange={handleChange}
                        value={values.password}
                        required
                      />

                      {errors.password &&
                        touched.password &&
                        errors.password && (
                          <p className="text-danger">{errors?.password}</p>
                        )}
                    </div>

                    <button
                      type="submit"
                      className="add-vehicle-update-btn mt-3"
                    >
                      Update Password
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn-absol btn-save">
                  Send Invite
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
