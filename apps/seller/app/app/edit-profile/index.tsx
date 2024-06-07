'use client';
import { useEffect, useState } from 'react';
import trash2 from '../../../assets/trash2.png';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useQuery } from '@apollo/client';
import { GET_USER_DETAILS } from '../../../graphql/queries/profile';
import { Spinner } from '@wtx/shared/ui';

const EditProfile = () => {
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [imgUrl, setImgUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [initialValues, setInitialValues] = useState({
    businessName: '',
    email: '',
    fullName: '',
    position: '',
    identityDocumentNo: '',
    businessEmailId: '',
    businessPhone: '',
    website: '',
    company: '',
  });

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  const { loading, data } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
  });
  const SellerDetail = data?.getSellerDetailsById?.data;
  const {} = SellerDetail || '';

  const CompanyLogo = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'company_logo'
  );
  const RegCertificate = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'reg_certificate'
  );
  const AwardRecognisation = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'awards_recognition'
  );
  const CompanyImageVideo = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'company_images_videos'
  );
  const IdDocument = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'id_document'
  );
  useEffect(() => {
    if (SellerDetail) {
      setInitialValues({
        businessName: SellerDetail?.businessName,
        email: SellerDetail?.email,
        fullName: SellerDetail?.fullName,
        position: SellerDetail?.representativeInformation?.position,
        identityDocumentNo:
          SellerDetail?.representativeInformation?.identityDocumentNo,
        businessEmailId:
          SellerDetail?.additionalBusinessInformation?.businessEmailId,
        businessPhone:
          SellerDetail?.additionalBusinessInformation?.businessPhone,
        website: SellerDetail?.website,
        company: SellerDetail?.additionalBusinessInformation?.aboutCompany,
      });
    }
  }, [SellerDetail]);
  console.log('initialvalue', initialValues);
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any
  ) => {
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
      let toastId;
      try {
        toastId = toast.loading('Uploading...');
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
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const toastId = toast.loading('Uploading...');
    if (e.target.files) {
      const file = e.target.files[0];
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${
          file.name.split('.')[1]
        }`,
        file,
        { contentType: file.type }
      );
      const url = await Storage.get(stored.key, { level: 'public' });
      const ImageUrl = url.split('?')[0];
      // const { data } = await updateBuyer({
      //   variables: {
      //     input: {
      //       image: ImageUrl,
      //       id: buyerId,
      //     },
      //   },
      // });
      if (!data?.updateBuyer?.success) {
        toast.error(data?.updateBuyer?.message);
      } else {
        toast.success('Profile picture updated successfully!');
        setImgUrl(ImageUrl);
      }
      toast.dismiss(toastId);
    }
  };
  console.log('SellerDetail', SellerDetail);
  return (
    <Spinner show={loading}>
      <section className="">
        <div className="container">
          <div className="row">
            <div className="col-12 col-md-12 col-lg-12">
              <div className="card mt-3">
                <div className="card-body ">
                  <div className="row py-3 px-5">
                    <div className="header-body profile_header">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="col">
                          <h6 className="header-title mb-0">Seller Profile</h6>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Formik
                    initialValues={initialValues}
                    enableReinitialize
                    onSubmit={(values) => {
                      console.log('values', values);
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
                          <div className="row py-0 px-5">
                            <div className="col-lg-2 col-md-3">
                              <div className="position-relative">
                                {SellerDetail?.image || imgUrl.length ? (
                                  <img
                                    onError={({ currentTarget }) => {
                                      currentTarget.onerror = null; // prevents looping
                                      currentTarget.src =
                                        'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png';
                                    }}
                                    className="image icon-shape icon-xxxl bg-light rounded-50"
                                    style={{ objectFit: 'cover' }}
                                    src={
                                      imgUrl?.length
                                        ? imgUrl
                                        : SellerDetail?.image
                                    }
                                    alt="Image"
                                  />
                                ) : (
                                  <svg
                                    width="100"
                                    height="100"
                                    viewBox="0 0 100 100"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <rect
                                      width="100"
                                      height="100"
                                      rx="50"
                                      fill="#E6E6E6"
                                    />
                                    <path
                                      fill-rule="evenodd"
                                      clip-rule="evenodd"
                                      d="M44.2543 35.3757C45.7782 33.8546 47.845 33 50 33C52.155 33 54.2218 33.8546 55.7457 35.3757C57.2695 36.8968 58.1256 38.9599 58.1256 41.1111C58.1256 43.2623 57.2695 45.3254 55.7457 46.8465C54.2218 48.3677 52.155 49.2222 50 49.2222C47.845 49.2222 45.7782 48.3677 44.2543 46.8465C42.7305 45.3254 41.8744 43.2623 41.8744 41.1111C41.8744 38.9599 42.7305 36.8968 44.2543 35.3757ZM50 35C48.3763 35 46.8192 35.6438 45.6711 36.7899C44.523 37.936 43.878 39.4903 43.878 41.1111C43.878 42.7319 44.523 44.2863 45.6711 45.4323C46.8192 46.5784 48.3763 47.2222 50 47.2222C51.6237 47.2222 53.1808 46.5784 54.3289 45.4323C55.477 44.2863 56.122 42.7319 56.122 41.1111C56.122 39.4903 55.477 37.936 54.3289 36.7899C53.1808 35.6438 51.6237 35 50 35ZM46.4381 56.3333C44.8144 56.3333 43.2573 56.9772 42.1092 58.1232C40.9611 59.2693 40.3161 60.8237 40.3161 62.4444V66C40.3161 66.5523 39.8676 67 39.3143 67C38.761 67 38.3125 66.5523 38.3125 66V62.4444C38.3125 60.2932 39.1686 58.2302 40.6924 56.709C42.2163 55.1879 44.283 54.3333 46.4381 54.3333H53.5619C55.7169 54.3333 57.7837 55.1879 59.3076 56.709C60.8314 58.2302 61.6875 60.2932 61.6875 62.4444V66C61.6875 66.5523 61.239 67 60.6857 67C60.1324 67 59.6839 66.5523 59.6839 66V62.4444C59.6839 60.8237 59.0389 59.2693 57.8908 58.1232C56.7427 56.9772 55.1856 56.3333 53.5619 56.3333H46.4381Z"
                                      fill="#CFCFCF"
                                    />
                                    <path
                                      d="M38.3125 64.875H61.6875V66.5C61.6875 66.7761 61.4636 67 61.1875 67H38.8125C38.5364 67 38.3125 66.7761 38.3125 66.5V64.875Z"
                                      fill="#CFCFCF"
                                    />
                                  </svg>
                                )}
                                <div
                                  className="file-upload position-absolute bottom-0 mt-n2 me-n1"
                                  style={{ left: '65px' }}
                                >
                                  <input
                                    type="file"
                                    id="profile"
                                    className="file-input"
                                    accept="image/*"
                                    onChange={(e) => {
                                      handleImageChange(e);
                                    }}
                                  />
                                  <span className="icon-shape icon-sm rounded-circle bg-white">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width={12}
                                      height={12}
                                      fill="currentColor"
                                      className="bi bi-pencil-fill text-muted"
                                      viewBox="0 0 16 16"
                                    >
                                      <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                                    </svg>
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="col-lg-4  col-md-6 px-4 user_info">
                              <h5>Personal Details</h5>
                              <div className="mb-3">
                                <label
                                  className="form-label-custom"
                                  htmlFor="name"
                                >
                                  <span className="form-label-custom">
                                    Full Name
                                  </span>
                                  <span className="form-label-required">*</span>
                                </label>
                                <input
                                  type="text"
                                  id="fullName"
                                  className="form-control custom-input"
                                  name="fullName"
                                  onChange={handleChange}
                                  value={values?.fullName || ''}
                                />
                                {errors.fullName &&
                                  touched.fullName &&
                                  errors.fullName && (
                                    <p className="text-danger">
                                      {errors?.fullName}
                                    </p>
                                  )}
                              </div>

                              <div className="mt-2">
                                <span className="tit-8">Email ID</span>
                                <input
                                  type="text"
                                  id="email"
                                  className="form-control custom-input"
                                  name="email"
                                  onChange={handleChange}
                                  value={values?.email || ''}
                                />
                                {errors.email &&
                                  touched.email &&
                                  errors.email && (
                                    <p className="text-danger">
                                      {errors?.email}
                                    </p>
                                  )}
                              </div>
                              <div className="mb-3">
                                <label
                                  className="form-label-custom"
                                  htmlFor="email"
                                >
                                  <span className="form-label-custom">
                                    Position
                                  </span>
                                  <span className="form-label-required">*</span>
                                </label>
                                <select
                                  className="form-control"
                                  name="position"
                                  onChange={handleChange}
                                  value={values?.position || ''}
                                >
                                  <option value="">Select</option>
                                  <option value="C2">Position 1</option>
                                  <option value="C3">Position 2</option>
                                </select>
                                {errors.position &&
                                  touched.position &&
                                  errors.position && (
                                    <p className="text-danger">
                                      {errors?.position}
                                    </p>
                                  )}
                              </div>

                              <div className="mt-2">
                                <span className="tit-8">Identity Number </span>
                                <input
                                  type="text"
                                  className="form-control custom-input"
                                  name="identityDocumentNo"
                                  onChange={handleChange}
                                  value={values?.identityDocumentNo}
                                />
                                {errors.identityDocumentNo &&
                                  touched.identityDocumentNo &&
                                  errors.identityDocumentNo && (
                                    <p className="text-danger">
                                      {errors?.identityDocumentNo}
                                    </p>
                                  )}
                              </div>
                              <div className="d-flex justify-content-between mt-2">
                                <span className="tit-8">Identity Document</span>
                                <div className="flex-column"></div>
                              </div>
                              <div className="mb-3">
                                <label
                                  className="form-label-custom"
                                  htmlFor="name"
                                >
                                  <span className="form-label-custom">
                                    Identity Document
                                  </span>
                                  <span className="form-label-required">*</span>
                                </label>
                                <h5 className="title-disclaimer">
                                  Please upload one of the following documents
                                  Passport, Driving License or Social Security
                                  Card
                                </h5>
                              </div>
                              <div>
                                <input
                                  name="image"
                                  style={{ display: 'none' }}
                                  className="form-control"
                                  accept="image/*"
                                  width={100}
                                  type="file"
                                  id="profile12"
                                  // onChange={(e) => handleChangeProfile1(e)}
                                />
                                <label
                                  htmlFor="profile12"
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
                                  htmlFor="profile1"
                                  style={{ cursor: 'pointer' }}
                                  className="bg-white d-block w-100"
                                >
                                  <p className="upload-text">Upload</p>
                                </label>
                                <div className="d-flex gap-2">
                                  {/* {values?.applicant_id_document.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img.url}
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
                        // handleRemoveImage(img.url, 'applicant_id_document')
                      }
                    ></i>
                  </div>
                </div>
              ))} */}
                                </div>
                              </div>
                              {/* {errors.applicant_id_document &&
            touched.applicant_id_document &&
            errors.applicant_id_document && (
              <p className="text-danger">{errors?.applicant_id_document}</p>
            )} */}
                            </div>
                            <div className="col-md-6 px-5 user_info">
                              <h5>Business Details</h5>
                              <div className="row">
                                <div className="col-lg-8 col-md-12">
                                  <div className="d-flex justify-content-between mt-2">
                                    <span className="tit-8">Business Name</span>
                                    <span className="tit-1-a me-10">
                                      {SellerDetail?.businessName || 'N/A'}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between mt-2">
                                    <span className="tit-8">
                                      USDA (FSA) Farm
                                      <br /> Number
                                    </span>
                                    <span className="tit-1-a me-12">
                                      {SellerDetail?.usdaNumber || 'N/A'}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between mt-2">
                                    <span className="tit-8">
                                      Registered Address
                                    </span>
                                    <span className="tit-1-a ms-14">
                                      {
                                        SellerDetail?.registrationInformation
                                          ?.street
                                      }
                                      ,
                                      {
                                        SellerDetail?.registrationInformation
                                          ?.city
                                      }
                                      ,
                                      {
                                        SellerDetail?.registrationInformation
                                          ?.state
                                      }
                                      ,
                                      {
                                        SellerDetail?.registrationInformation
                                          ?.country
                                      }
                                      ,
                                      {
                                        SellerDetail?.registrationInformation
                                          ?.zipcode
                                      }
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between mt-2">
                                    <span className="tit-8">
                                      Type Of Business
                                    </span>
                                    <span className="tit-1-a  me-10">
                                      {SellerDetail
                                        ?.additionalBusinessInformation
                                        ?.typeOfBusiness || 'N/A'}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between mt-2">
                                    <span className="tit-8">
                                      Type of Industry
                                    </span>
                                    <span className="tit-1-a  me-11">
                                      {SellerDetail
                                        ?.additionalBusinessInformation
                                        ?.typeOfIndustry || 'N/A'}
                                    </span>
                                  </div>
                                  <div className="mt-2">
                                    <span className="tit-8">
                                      Business Email
                                    </span>
                                    <input
                                      type="text"
                                      className="form-control custom-input"
                                      name="businessEmailId"
                                      onChange={handleChange}
                                      value={values?.businessEmailId || ''}
                                    />
                                    {errors.businessEmailId &&
                                      touched.businessEmailId &&
                                      errors.businessEmailId && (
                                        <p className="text-danger">
                                          {errors?.businessEmailId}
                                        </p>
                                      )}
                                  </div>
                                  <div className="mt-2">
                                    <span className="tit-8">
                                      Business Contact Number
                                    </span>
                                    <input
                                      type="text"
                                      className="form-control custom-input"
                                      name="businessPhone"
                                      onChange={handleChange}
                                      value={values?.businessPhone || ''}
                                    />
                                    {errors.businessPhone &&
                                      touched.businessPhone &&
                                      errors.businessPhone && (
                                        <p className="text-danger">
                                          {errors?.businessPhone}
                                        </p>
                                      )}
                                  </div>
                                  <div className="mt-2">
                                    <span className="tit-8">
                                      Company Website
                                    </span>
                                    <input
                                      type="text"
                                      className="form-control custom-input"
                                      name="website"
                                      onChange={handleChange}
                                      value={values?.website || ''}
                                    />
                                    {errors.website &&
                                      touched.website &&
                                      errors.website && (
                                        <p className="text-danger">
                                          {errors?.website}
                                        </p>
                                      )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="row py-5 px-5">
                            <div className="col-md-12">
                              <div className="d-block">
                                <div className="mb-3">
                                  <label
                                    className="form-label-custom"
                                    htmlFor="name"
                                  >
                                    <span className="form-label-custom">
                                      About Company
                                    </span>
                                    <span className="form-label-required">
                                      *
                                    </span>
                                  </label>
                                  <input
                                    type="text"
                                    id="company_description"
                                    className="form-control custom-input"
                                    name="website"
                                    onChange={handleChange}
                                    value={values.company}
                                  />
                                  {errors.company &&
                                    touched.company &&
                                    errors.company && (
                                      <p className="text-danger">
                                        {errors?.website}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="row py-5 px-5">
                            <div>
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <h4 className="table-title1 mt-4">
                                  Company Logo
                                </h4>
                              </label>
                              <input
                                name="image"
                                style={{ display: 'none' }}
                                className="form-control"
                                accept=".png, .jpg, .jpeg"
                                width={100}
                                type="file"
                                id="profile"
                                // onChange={(e) => handleChangeProfile(e)}
                              />
                              <label
                                htmlFor="profile"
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
                                htmlFor="profile"
                                style={{ cursor: 'pointer' }}
                                className="bg-white d-block w-100"
                              >
                                <p className="upload-text">Upload</p>
                              </label>{' '}
                              {/* {values?.company_logo && (
          <div className="pb-2">
            <img
              src={values?.company_logo?.url}
              height={100}
              width={160}
              style={{ cursor: 'pointer', objectFit: 'cover', borderRadius: 7 }}
              alt=""
              className="preview"
            />
          </div>
        )} */}
                            </div>
                            <h4 className="table-title1 mt-4">
                              Company Registration Certficate
                            </h4>
                            <div className="d-flex gap-2 cursor-pointer align-items-center">
                              <div className="flex-wrap">
                                <input
                                  id={'company_certficate'}
                                  type="file"
                                  disabled={isLoading}
                                  style={{ display: 'none' }}
                                  accept=".png, .jpeg,.pdf"
                                  // onChange={(e) =>
                                  //   handleUploadDocx(
                                  //     e,
                                  //     values.company_certficate,
                                  //     setFieldValue,
                                  //     'company_certficate'
                                  //   )
                                  // }
                                />

                                <label
                                  htmlFor={'company_certficate'}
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
                                  htmlFor={'company_certficate'}
                                  style={{ cursor: 'pointer' }}
                                  className="bg-white d-block w-100"
                                >
                                  <p className="upload-text">Upload</p>
                                </label>
                              </div>

                              {/* Display uploaded images */}
                              {/* {values?.company_certficate?.map(
                                (media: any, i: any) => (
                                  <div key={i} className="mb-6">
                                    <div className="position-relative">
                                      <a href={media?.url} target="_blank">
                                        {media?.type === 'image' ? (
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
                                        ) : (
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
                                        )}
                                      </a>
                                      <img
                                        src={trash2.src}
                                        className="p-1 cursor-pointer trash-icon mb-2"
                                        onClick={() => {
                                          const updatedMedias =
                                            values?.documents?.filter(
                                              (item: any, ind: any) => ind !== i
                                            );
                                          setFieldValue(
                                            'company_certficate',
                                            updatedMedias
                                          );
                                        }}
                                      />
                                    </div>
                                  </div>
                                )
                              )} */}

                              {/* {errors.documents &&
                                touched.documents &&
                                errors.documents && (
                                  <p className="text-danger">
                                    {errors?.documents}
                                  </p>
                                )} */}
                            </div>
                            <div className="form-group d-flex flex-wrap gap-2 mb-3">
                              <label
                                className="form-label-custom w-100"
                                htmlFor="name"
                              >
                                <h4 className="table-title1 mt-4">
                                  Company Images/Videos
                                </h4>
                              </label>
                              <div>
                                <input
                                  id="VideoUpload"
                                  type="file"
                                  style={{ display: 'none' }}
                                  // multiple
                                  accept="image/*,video/mp4"
                                  // onChange={(e) => handleUploadImg(e, 'company_images_videos')}
                                />
                                <label
                                  htmlFor="VideoUpload"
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
                                  htmlFor="VideoUpload"
                                  style={{ cursor: 'pointer' }}
                                  className="bg-white d-block w-100"
                                >
                                  <p className="upload-text">Upload</p>
                                </label>
                              </div>
                              {/* {values?.company_images_videos?.map((item: any, index: any) =>
          item?.type === 'video' ? (
            <a
              href={item?.url}
              target="_blank"
              className="d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark"
              key={index}
            >
              <video
                autoPlay
                muted
                loop
                className="d-block "
                height={100}
                width={160}
                style={{
                  cursor: 'pointer',
                  objectFit: 'cover',
                  borderRadius: 7,
                }}
              >
                <source src={item?.url} type="video/mp4" />
              </video>
              <i
                className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                key={item?.url}
                // onClick={() =>
                //   handleRemoveImage(item?.url, 'company_images_videos')
                // }
              ></i>
            </a>
          ) : (
            <div key={index} className="mx-2 position-relative ">
              <div className="d-flex gap-2">
                <a href={item?.url} target="_blank">
                  <img
                    alt="product_image"
                    src={item?.url}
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
                  key={item?.id}
                  // onClick={() =>
                  //   handleRemoveImage(item?.url, 'company_images_videos')
                  // }
                ></i>
              </div>
            </div>
          )
        )} */}
                            </div>
                            <div className="form-group d-flex flex-wrap gap-2 mb-3">
                              <label
                                className="form-label-custom w-100"
                                htmlFor="name"
                              >
                                <h4 className="table-title1 mt-4">
                                  Awards & Recognition
                                </h4>
                              </label>
                              <div>
                                <input
                                  id="fileUpload"
                                  type="file"
                                  style={{ display: 'none' }}
                                  // multiple
                                  accept="image/*,video/mp4"
                                  // onChange={(e) => handleUploadImg(e, 'awards_recognition')}
                                />
                                <label
                                  htmlFor="fileUpload"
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
                                  htmlFor="fileUpload"
                                  style={{ cursor: 'pointer' }}
                                  className="bg-white d-block w-100"
                                >
                                  <p className="upload-text">Upload</p>
                                </label>
                              </div>
                              {/* {values?.awards_recognition?.map((item: any, index: any) =>
          item?.type === 'video' ? (
            <a
              href={item?.url}
              target="_blank"
              className="d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark"
              key={index}
            >
              <video
                autoPlay
                muted
                loop
                className="d-block "
                height={100}
                width={160}
                style={{
                  cursor: 'pointer',
                  objectFit: 'cover',
                  borderRadius: 7,
                }}
              >
                <source src={item?.url} type="video/mp4" />
              </video>
              <i
                className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                key={item?.url}
                // onClick={() =>
                //   handleRemoveImage(item?.url, 'awards_recognition')
                // }
              ></i>
            </a>
          ) : (
            <div key={index} className="mx-2 position-relative ">
              <div className="d-flex gap-2">
                <a href={item?.url} target="_blank">
                  <img
                    alt="product_image"
                    src={item?.url}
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
                  key={item?.id}
                  // onClick={() =>
                  //   handleRemoveImage(item?.url, 'awards_recognition')
                  // }
                ></i>
              </div>
            </div>
          )
        )} */}
                            </div>

                            <h4 className="table-title1 mt-4">
                              Additional Certificate
                            </h4>
                            <div className="d-flex gap-2 cursor-pointer align-items-center">
                              <div className="flex-wrap">
                                <input
                                  id={'certificates'}
                                  type="file"
                                  disabled={isLoading}
                                  style={{ display: 'none' }}
                                  accept=".png, .jpeg,.pdf"
                                  // onChange={(e) =>
                                  //   handleUploadDocx(
                                  //     e,
                                  //     values.certificates,
                                  //     setFieldValue,
                                  //     'certificates'
                                  //   )
                                  // }
                                />

                                <label
                                  htmlFor={'certificates'}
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
                                  htmlFor={'certificates'}
                                  style={{ cursor: 'pointer' }}
                                  className="bg-white d-block w-100"
                                >
                                  <p className="upload-text">Upload</p>
                                </label>
                              </div>
                              {/* Display uploaded images */}
                              {/* {values?.certificates?.map(
                                (media: any, i: any) => (
                                  <div key={i} className="mb-6">
                                    <div className="position-relative">
                                      <a href={media?.url} target="_blank">
                                        {media?.type === 'image' ? (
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
                                        ) : (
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
                                        )}
                                      </a>
                                      <img
                                        src={trash2.src}
                                        className="p-1 cursor-pointer trash-icon mb-2"
                                        onClick={() => {
                                          const updatedMedias =
                                            values?.certificates?.filter(
                                              (item: any, ind: any) => ind !== i
                                            );
                                          setFieldValue(
                                            'certificates',
                                            updatedMedias
                                          );
                                        }}
                                      />
                                    </div>
                                  </div>
                                )
                              )} */}

                              {/* {errors.certificates &&
                                touched.certificates &&
                                errors.certificates && (
                                  <p className="text-danger">
                                    {errors?.certificates}
                                  </p>
                                )} */}
                            </div>
                          </div>
                        </form>
                      </>
                    )}
                  </Formik>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Spinner>
  );
};

export default EditProfile;
