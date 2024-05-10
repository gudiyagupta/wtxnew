'use client';
import { useEffect, useState } from 'react';
import dummyUser from '../../../assets/dummyUser.jpg';
import verifiedTag from '../../../assets/verifiedTag.png';
import Gallery from '../../../assets/Gallery.png';
import trash from '../../../assets/trash.png';
import trash2 from '../../../assets/trash2.png';
import companyLogo from '../../../assets/companyLogo.png';
import { Storage } from 'aws-amplify';
import AddFarm from '../../../components/modal/add-farm';
import ForgotPassword from '../../../components/modal/change-password';
import { toast } from 'react-hot-toast';
import { Formik } from 'formik';

const EditProfile = () => {
  const [addOpenFarm, setAddOpenFarm] = useState<boolean>(false);
  const [openChangePassword, setOpenChangePassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any
  ) => {
    console.log('function runss');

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

  return (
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
                        <h6 className="header-title mb-0">Seller Details</h6>
                      </div>
                      <div className="mb-2">
                        <div className="d-flex align-items-center">
                          <button
                            className="btn-internal-1 mx-2 pb-1"
                            onClick={() => setOpenChangePassword(true)}
                          >
                            Update Password
                          </button>
                        </div>
                      </div>
                    </div>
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
                    awards: [],
                    certificates: [],
                    company_certficate:[]
                  }}
                  enableReinitialize
                  //   validationSchema={addVehicleValidation}
                  onSubmit={(values) => {
                    console.log('values', values);
                    // toast.success('Vehicle Added successfully!');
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
                            <img
                              src={dummyUser.src}
                              className="user_profile_img"
                              alt="..."
                              data-aos="fade-up"
                              data-aos-delay="100"
                            />
                          </div>
                          <div className="col-lg-4  col-md-6 px-4 user_info">
                            <h5>Personal Details</h5>
                            <div className="d-flex justify-content-between mt-2">
                              <span className="tit-8">Seller Name</span>
                              <span className="tit-1-a">
                                Rush Farms{' '}
                                <img
                                  src={verifiedTag.src}
                                  className="img-fluid"
                                  alt="..."
                                  data-aos="fade-up"
                                  data-aos-delay="100"
                                />
                              </span>
                            </div>
                            <div className="mt-2">
                              <span className="tit-8">Email ID</span>
                              <input
                                type="text"
                                className="form-control"
                                value="wyfive@socam.me"
                                disabled
                              />
                            </div>
                            <div className="mt-2">
                              <span className="tit-8">Position </span>
                              <input
                                type="text"
                                className="form-control"
                                value="Manager"
                              />
                            </div>
                            <div className="d-flex justify-content-between mt-2">
                              <span className="tit-8">Registered on</span>
                              <span className="tit-1-a">17th March, 2024</span>
                            </div>
                            <div className="d-flex justify-content-between mt-2">
                              <span className="tit-8">Identity Document</span>
                              <div className="flex-column">
                                <span className="tit-10">
                                  <img
                                    src={Gallery.src}
                                    className="img-fluid"
                                    alt="..."
                                    data-aos="fade-up"
                                    data-aos-delay="100"
                                  />
                                  Passport Front
                                </span>
                                <br />

                                <span className="tit-10">
                                  <img
                                    src={Gallery.src}
                                    className="img-fluid"
                                    alt="..."
                                    data-aos="fade-up"
                                    data-aos-delay="100"
                                  />
                                  Passport Back
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6 px-5 user_info">
                            <h5>Business Details</h5>
                            <div className="row">
                              <div className="col-lg-8 col-md-12">
                                <div className="d-flex justify-content-between mt-2">
                                  <span className="tit-8">Business Name</span>
                                  <span className="tit-1-a me-10">
                                    Test Company
                                  </span>
                                </div>
                                <div className="d-flex justify-content-between mt-2">
                                  <span className="tit-8">
                                    USDA (FSA) Farm
                                    <br /> Number
                                  </span>
                                  <span className="tit-1-a me-12">
                                    123456789
                                  </span>
                                </div>
                                <div className="d-flex justify-content-between mt-2">
                                  <span className="tit-8">
                                    Registered Address
                                  </span>
                                  <span className="tit-1-a ms-14">
                                    New York-New York Hotel & Casino 3790,1red
                                    street, Las Vegas,891091
                                  </span>
                                </div>
                                <div className="d-flex justify-content-between mt-2">
                                  <span className="tit-8">
                                    Type Of Business
                                  </span>
                                  <span className="tit-1-a  me-10">
                                    Proprietorship
                                  </span>
                                </div>
                                <div className="d-flex justify-content-between mt-2">
                                  <span className="tit-8">
                                    Type of Industry
                                  </span>
                                  <span className="tit-1-a  me-11">
                                    Corps dealer
                                  </span>
                                </div>
                                <div className="mt-2">
                                  <span className="tit-8">Business Email</span>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value="test@yopmail.com"
                                  />
                                </div>
                                <div className="mt-2">
                                  <span className="tit-8">
                                    Business Contact Number
                                  </span>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value="+91********"
                                  />
                                </div>
                                <div className="mt-2">
                                  <span className="tit-8">Company Website</span>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value="www.testcompany.com"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="row py-5 px-5">
                          <div className="col-md-12">
                            <div className="d-block">
                              <div className="">
                                <h4>About Company</h4>
                              </div>
                              <div className="px-4 profile_descp">
                                <p>
                                  Lorem ipsum dolor sit amet, consectetur
                                  adipisicing elit, sed do eiusmod tempor
                                  incididunt ut labore et dolore magna aliqua.
                                  Ut enim ad minim veniam, quis nostrud
                                  exercitation ullamco laboris nisi ut aliquip
                                  ex ea commodo consequat. Duis aute irure dolor
                                  in reprehenderit in voluptate velit esse
                                  cillum dolore eu fugiat nulla pariatur.
                                  Excepteur sint occaecat cupidatat non
                                  proident, sunt in culpa qui ofcia deserunt
                                  mollit anim
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="row py-5 px-5">
                          <h4 className="table-title1 mt-4">Company Logo</h4>
                          <div className="d-flex gap-2 cursor-pointer align-items-center">
                            <div className="flex-wrap">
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

                              <label
                                htmlFor={'idx_reg'}
                                style={{ cursor: 'pointer' }}
                                className="bg-white d-block w-100"
                              >
                                <p className="upload-text">Upload</p>
                              </label>
                            </div>

                            {/* Display uploaded images */}
                            {values?.documents?.map((media: any, i: any) => (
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
                                      setFieldValue('documents', updatedMedias);
                                    }}
                                  />
                                </div>
                              </div>
                            ))}

                            {errors.documents &&
                              touched.documents &&
                              errors.documents && (
                                <p className="text-danger">
                                  {errors?.documents}
                                </p>
                              )}
                          </div>
                          <h4 className="table-title1 mt-4">Company Registration Certficate</h4>
                          <div className="d-flex gap-2 cursor-pointer align-items-center">
                            <div className="flex-wrap">
                              <input
                                id={'company_certficate'}
                                type="file"
                                disabled={isLoading}
                                style={{ display: 'none' }}
                                accept=".png, .jpeg,.pdf"
                                onChange={(e) =>
                                  handleUploadDocx(
                                    e,
                                    values.company_certficate,
                                    setFieldValue,
                                    'company_certficate'
                                  )
                                }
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
                            {values?.company_certficate?.map((media: any, i: any) => (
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
                                      setFieldValue('company_certficate', updatedMedias);
                                    }}
                                  />
                                </div>
                              </div>
                            ))}

                            {errors.documents &&
                              touched.documents &&
                              errors.documents && (
                                <p className="text-danger">
                                  {errors?.documents}
                                </p>
                              )}
                          </div>

                          <h4 className="table-title1 mt-4">
                            Company Images/Videos
                          </h4>
                          <div className="d-flex gap-2 cursor-pointer align-items-center">
                            <div className="flex-wrap">
                              <input
                                id={'company_images'}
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

                              <label
                                htmlFor={'company_images'}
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
                                htmlFor={'company_images'}
                                style={{ cursor: 'pointer' }}
                                className="bg-white d-block w-100"
                              >
                                <p className="upload-text">Upload</p>
                              </label>
                            </div>

                            {/* Display uploaded images */}
                            {values?.images?.map((media: any, i: any) => (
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
                                    className="p-1  cursor-pointer trash-icon mb-2"
                                    onClick={() => {
                                      const updatedMedias =
                                        values?.documents?.filter(
                                          (item: any, ind: any) => ind !== i
                                        );
                                      setFieldValue('images', updatedMedias);
                                    }}
                                  />
                                </div>
                              </div>
                            ))}

                            {errors.images &&
                              touched.images &&
                              errors.images && (
                                <p className="text-danger">{errors?.images}</p>
                              )}
                          </div>
                          <h4 className="table-title1 mt-4">
                            Awards & Recognition
                          </h4>
                          <div className="d-flex gap-2 cursor-pointer align-items-center">
                            <div className="flex-wrap">
                              <input
                                id={'awards'}
                                type="file"
                                disabled={isLoading}
                                style={{ display: 'none' }}
                                accept=".png, .jpeg,.pdf"
                                onChange={(e) =>
                                  handleUploadDocx(
                                    e,
                                    values.awards,
                                    setFieldValue,
                                    'awards'
                                  )
                                }
                              />

                              <label
                                htmlFor={'awards'}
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
                                htmlFor={'awards'}
                                style={{ cursor: 'pointer' }}
                                className="bg-white d-block w-100"
                              >
                                <p className="upload-text">Upload</p>
                              </label>
                            </div>

                            {/* Display uploaded images */}
                            {values?.awards?.map((media: any, i: any) => (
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
                                    className="p-1  cursor-pointer trash-icon mb-2"
                                    onClick={() => {
                                      const updatedMedias =
                                        values?.awards?.filter(
                                          (item: any, ind: any) => ind !== i
                                        );
                                      setFieldValue('awards', updatedMedias);
                                    }}
                                  />
                                </div>
                              </div>
                            ))}

                            {errors.awards &&
                              touched.awards &&
                              errors.awards && (
                                <p className="text-danger">{errors?.awards}</p>
                              )}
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
                                onChange={(e) =>
                                  handleUploadDocx(
                                    e,
                                    values.certificates,
                                    setFieldValue,
                                    'certificates'
                                  )
                                }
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
                            {values?.certificates?.map((media: any, i: any) => (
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
                            ))}

                            {errors.certificates &&
                              touched.certificates &&
                              errors.certificates && (
                                <p className="text-danger">
                                  {errors?.certificates}
                                </p>
                              )}
                          </div>
                        </div>
                        <div className="row py-5 px-5 mb-7">
                          <div className="col-md-12">
                            <div className="row">
                              <div className="col-lg-6 col-md-8">
                                <div className="d-flex justify-content-between">
                                  <h4>Farms Details</h4>
                                  <button
                                    className="btn-internal-1 btn_internal_1a"
                                    onClick={() => setAddOpenFarm(true)}
                                  >
                                    Add New Farm
                                  </button>
                                </div>
                                <div className="d-flex align-items-center mt-2">
                                  <div className="farm_details">
                                    <div className="d-block">
                                      <p className=" tit-1 mb-1">Farm 1</p>
                                      <p className="farm_info tit-1 mb-1">
                                        USDA (FSA) Farm Number
                                      </p>
                                      <p className=" tit-1 mb-0">
                                        Address line 1, Address line 2, country,
                                        state, city, Zipcode
                                      </p>
                                    </div>
                                  </div>
                                  <img
                                    src={trash.src}
                                    alt="trash"
                                    className="ms-2"
                                  />
                                </div>
                                <div className="d-flex align-items-center mt-2">
                                  <div className="farm_details">
                                    <div className="d-block">
                                      <p className=" tit-1 mb-1">Farm 1</p>
                                      <p className=" tit-1 mb-1">
                                        USDA (FSA) Farm Number
                                      </p>
                                      <p className=" tit-1 mb-0">
                                        Address line 1, Address line 2, country,
                                        state, city, Zipcode
                                      </p>
                                    </div>
                                  </div>
                                  <img
                                    src={trash.src}
                                    alt="trash"
                                    className="ms-2"
                                  />
                                </div>
                                <div className="d-flex align-items-center mt-2">
                                  <div className="farm_details">
                                    <div className="d-block">
                                      <p className="tit-1 mb-1">Farm 1</p>
                                      <p className=" tit-1 mb-1">
                                        USDA (FSA) Farm Number
                                      </p>
                                      <p className="tit-1 mb-0">
                                        Address line 1, Address line 2, country,
                                        state, city, Zipcode
                                      </p>
                                    </div>
                                  </div>
                                  <img
                                    src={trash.src}
                                    alt="trash"
                                    className="ms-2"
                                  />
                                </div>
                              </div>
                              <div className="col-lg-5 col-md-8 bank_info">
                                <div className="d-flex justify-content-between">
                                  <h4>Bank Details</h4>
                                  <button className="btn-internal-1">
                                    Update
                                  </button>
                                </div>
                                <div>
                                  <div className="mt-2">
                                    <label className="tit-1">Bank Name</label>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value="HSBC Bank"
                                    />
                                  </div>
                                  <div className="mt-2">
                                    <label className="tit-1">
                                      Account Holder Name
                                    </label>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value="Test Company"
                                    />
                                  </div>
                                  <div className="mt-2">
                                    <label className="tit-1">
                                      Account Number
                                    </label>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value="HS000012345678"
                                    />
                                  </div>
                                  <div className="mt-2">
                                    <label className="tit-1">
                                      Routing Number
                                    </label>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value="00014582769134452"
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-1"></div>
                            </div>
                            <div className="row mt-8 mb-15 submit_quote_btn">
                              <div className="col-12 col-lg-12 p-0">
                                <button className="btn-submit btn-update">
                                  Save Changes
                                </button>
                              </div>
                            </div>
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
      {addOpenFarm && <AddFarm onClose={() => setAddOpenFarm(false)} />}
      {openChangePassword && (
        <ForgotPassword onClose={() => setOpenChangePassword(false)} />
      )}
    </section>
  );
};

export default EditProfile;
