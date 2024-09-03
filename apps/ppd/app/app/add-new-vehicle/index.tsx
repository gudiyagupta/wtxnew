'use client';

import React, { useEffect, useState } from 'react';
import { Formik } from 'formik';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import {
  CREATE_VEHICLE_MUTATION,
  UPDATE_VEHICLE_MUTATION,
} from '../../../graphql/mutation/query/index';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import 'react-datepicker/dist/react-datepicker.css';

// Static imports
import dropdown from '../../../assets/dropdown.png';
import addVehicleValidation from '../../../validations/addVehicelValidation';
import { GET_VEHICLE_DETAILS_BY_ID } from 'apps/ppd/graphql/queries';
import { isValidImageFileUploaded } from 'apps/ppd/utils';

const AddNewVehicle = (props: any) => {
  const { params } = props;
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);

  const VehicleType = [
    {
      vehicleType: 'DRY_VAN',
      vehicleName: 'Dry van',
    },
    {
      vehicleType: 'FLATBED_48',
      vehicleName: 'Flatbed 48',
    },
    {
      vehicleType: 'CONESTOGA_48',
      vehicleName: 'Conestoga 48',
    },
    {
      vehicleType: 'STEP_DECK_48',
      vehicleName: 'Step deck 48',
    },
    {
      vehicleType: 'REEFER_53',
      vehicleName: 'Reefer 53',
    },
    {
      vehicleType: 'FLATBED_53',
      vehicleName: 'Flatbed 53',
    },
    {
      vehicleType: 'CONESTOGA_53',
      vehicleName: 'Conestoga 53',
    },
    {
      vehicleType: 'STEP_DECK_53',
      vehicleName: 'Step deck 48',
    },
  ];
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedData = window.localStorage.getItem('vehicleList');
      if (storedData) {
        const vehicleData = JSON.parse(storedData);
        setData(vehicleData);
      }
    }
    if (id) {
      getVehicleDetails();
    }
  }, [id]);

  const [getVehicleDetails, { data: vehicleData }] = useLazyQuery(
    GET_VEHICLE_DETAILS_BY_ID,
    {
      variables: {
        getVehicleDetailById: id,
      },
    }
  );

  const [createVehicle] = useMutation(CREATE_VEHICLE_MUTATION, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.addNewVehicle?.success) {
        toast.success('Vehicle added succesfully');
        window.location.href = '/app/vehicles';
      } else {
        toast.error(data?.addNewVehicle?.message);
      }
    },
  });
  const [updateVehicle] = useMutation(UPDATE_VEHICLE_MUTATION, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.updateVehicles?.success) {
        toast.success('Vehicle updated succesfully');
        router.push('/app/vehicles');
      } else {
        toast.error(data?.updateVehicles?.message);
      }
    },
  });
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any,
    docType: string
  ) => {
    if (
      e.target.files &&
      e.target.files[0] &&
      e.target.files.length > 0 &&
      isValidImageFileUploaded(e?.target?.files[0], docType)
    ) {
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
        setFieldValue(type, newState);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload! Try again.');
      } finally {
        toast.dismiss(toastId);
      }
    } else {
      toast.error('Uploaded file is not supported. Please upload again.');
    }
  };

  const handleCreateVehicle = (input: any, setSubmitting: any) => {
    createVehicle({ variables: { input } })
      .then(() => {
        false;
      })
      .catch((error) => {
        console.error('Error creating vehicle:', error);
        setSubmitting(false);
      });
  };
  const handleUpdateVehicle = (input: any, setSubmitting: any) => {
    let param = {
      ...input,
      id: id,
    };
    updateVehicle({ variables: { input: param } })
      .then(() => {
        false;
      })
      .catch((error) => {
        console.error('Error updateing vehicle:', error);
        setSubmitting(false);
      });
  };
  const apiData = vehicleData?.getVehicleDetailById?.data;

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
          <h5 className="back-button m-0">{id ? 'Edit' : 'New'} Vehicle</h5>
        </div>
      </div>
      <Formik
        initialValues={{
          type: id ? apiData?.vehicleType : '',
          number: id ? apiData?.vehicleNumber : '',
          documents: id ? apiData?.vehicleDocuments : [],
          images: id ? apiData?.vehicleImages : [],
        }}
        enableReinitialize
        validationSchema={addVehicleValidation}
        onSubmit={(values, { setSubmitting }) => {
          setSubmitting(true);
          const mappedDocuments = values.documents.map((doc: any) => ({
            name: doc?.name || doc?.desc,
            desc: doc?.name || doc?.desc,
            url: doc?.url,
            type: doc?.type,
          }));

          const mappedImages = values.images.map((image: any) => ({
            name: image?.name || image?.desc,
            desc: image?.name || image?.desc,
            url: image?.url,
            type: image?.type,
          }));

          const input = {
            vehicleDocuments: mappedDocuments,
            vehicleImages: mappedImages,
            vehicleType: values.type,
            vehicleNumber: values.number,
          };
          id
            ? handleUpdateVehicle(input, setSubmitting)
            : handleCreateVehicle(input, setSubmitting);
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
          isSubmitting,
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
                        >
                          <option value="">Select</option>
                          {VehicleType?.map((items: any, index: number) => (
                            <option key={index} value={`${items.vehicleType}`}>
                              {items.vehicleName}
                            </option>
                          ))}
                        </select>
                        <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                      </div>

                      {errors.type && touched.type && errors.type && (
                        <p className="text-danger">{errors?.type as string}</p>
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
                        <p className="text-danger">
                          {errors?.number as string}
                        </p>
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
                              'documents',
                              '4'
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
                          <p className="text-danger">
                            {errors?.documents as string}
                          </p>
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
                              'images',
                              '1'
                            )
                          }
                        />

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

                        <label
                          htmlFor={'idx_image'}
                          style={{ cursor: 'pointer' }}
                          className="bg-white d-block w-100"
                        >
                          <p className="upload-text">Upload</p>
                        </label>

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
                        <p className="text-danger">
                          {errors?.images as string}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-absol"
                  style={{ background: '#183B59' }}
                  disabled={isSubmitting}
                >
                  {id ? 'Update' : 'Save'}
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
