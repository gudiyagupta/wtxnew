'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import SucessModal from '../../../../components/modal/success-modal';
import dropdown from '../../../../assets/dropdown.png';

const ViewRaisedDetails = (props: any) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Upload Registration certificate documents
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size > 10485760) {
        toast.error('The file is too large.');
        return;
      }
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

        const newState = structuredClone(values?.reg_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState[idx].medias.pop()
        newState.push(temp);
        toast.success('Uploaded');
        console.log('upload', newState);
        setFieldValue('reg_certificate', newState);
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
    <>
      <div className="table-tabs rounded rf-det-container position-relative">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Request for Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={{
            name: '',
            quantity: '',
            details: ``,
            unit: '',
            reg_certificate: [],
            integrity_tracker: 'No',
          }}
          enableReinitialize
          // validationSchema={addDriverValidation}
          onSubmit={(values) => {
            console.log('values', values);
            // toast.success('Open RFQ raised successfully!');
            setOpen(true);
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
            /* and other goodies */
          }) => (
            <>
              <form onSubmit={handleSubmit}>
                <div className="container mt-3">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <h3 className="rfq-title mb-2">
                        Raise your open request
                      </h3>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Product Name
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="text"
                          id="name"
                          className="form-control custom-input"
                          name="name"
                          onChange={handleChange}
                          value={values.name}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Source Quantity
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <div className="d-flex">
                          <input
                            type="number"
                            id="quantity"
                            className="form-control custom-input w-50 me-2"
                            name="quantity"
                            placeholder="Please Enter"
                            onChange={handleChange}
                            value={values.quantity}
                            required
                          />
                          <div className="custom-select-dropdown w-50">
                            <select
                              className="form-control"
                              name="unit"
                              onChange={handleChange}
                              value={values.unit}
                              required
                            >
                              <option value="">Units</option>
                              <option value="kg">KG</option>
                              <option value="cm">CM</option>
                            </select>
                            <img
                              src={dropdown.src}
                              className="dropdown-icon"
                              alt="dropdown"
                            />
                          </div>
                        </div>
                      </div>
                      <label className="form-label-custom mt-1" htmlFor="name">
                        <span className="form-label-custom">
                          Integrity Tracker required?
                        </span>
                        {/* <span className="form-label-required">*</span> */}
                      </label>
                      <div className="mb-3">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="integrity_tracker"
                            value="Yes"
                            checked={values.integrity_tracker === 'Yes'} // Check if the value matches 'Yes'
                            id="inlineRadio1"
                            onChange={(e) => {
                              setFieldValue('integrity_tracker', 'Yes'); // Set value to 'Yes' when selected
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Yes
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="integrity_tracker"
                            value="No"
                            id="inlineRadio2"
                            checked={values.integrity_tracker === 'No'} // Check if the value matches 'No'
                            onChange={(e) => {
                              setFieldValue('integrity_tracker', 'No'); // Set value to 'No' when selected
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            No
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mb-3 mt-1">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Detailed Requirements
                    </label>
                    <span className="form-label-required">*</span>
                    <textarea
                      name="details"
                      className="form-control"
                      id="textarea-input"
                      rows={10}
                      placeholder="Enter Description"
                      value={values.details}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Attachement
                    </label>
                    <label
                      htmlFor={'idx_reg'}
                      style={{ cursor: 'pointer' }}
                      className="bg-white d-block w-100"
                    >
                      <p className="text-danger font-size-14">
                        Max File Size: 10MB, Types Supported: jpg, jpeg, png,
                        pdf, docx, doc
                      </p>
                    </label>
                    <div>
                      <div className="d-flex gap-2 cursor-pointer flex-wrap">
                        <input
                          id={'idx_reg'}
                          type="file"
                          disabled={isLoading}
                          style={{ display: 'none' }}
                          accept=".png, .jpeg,.pdf, .jpg, .docx, .doc "
                          onChange={(e) =>
                            handleUploadDocx(e, values, setFieldValue)
                          }
                        />
                        <>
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
                              <i className="fs-5 bi bi-upload" />{' '}
                            </strong>
                          </label>
                          <label
                            htmlFor={'idx_reg'}
                            style={{ cursor: 'pointer' }}
                            className="bg-white d-block w-100"
                          >
                            <p className="upload-text ms-2">Upload</p>
                          </label>
                        </>
                        {values?.reg_certificate?.map((media: any, i: any) => (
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
                                      values?.reg_certificate?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFieldValue(
                                      'reg_certificate',
                                      updatedMedias
                                    );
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
                                      values?.reg_certificate?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFieldValue(
                                      'reg_certificate',
                                      updatedMedias
                                    );
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {errors.reg_certificate &&
                        touched.reg_certificate &&
                        errors.reg_certificate && (
                          <p className="text-danger">
                            {errors?.reg_certificate}
                          </p>
                        )}
                    </div>
                  </div>
                  <div className="mt-5">
                    <button className="btn-filled w-100 w-sm-20" type="submit">
                      Raise Open RFQ
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </Formik>
      </div>
      <>
        {open && (
          <SucessModal
            title="RFQ Raised Successfully!"
            subtitle="RFQ ID: #RFQ2T3FF55"
            btnName="Go back to RFQ Tab"
            successHandler={() => {
              router.back();
              setOpen(false);
            }}
          />
        )}
      </>
    </>
  );
};

export default ViewRaisedDetails;
