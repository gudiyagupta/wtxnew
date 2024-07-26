/* eslint-disable react/no-unescaped-entities */
import React, { useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import countriesList from '../../../data/countries.json';
import dropdown from '../../../assets/dropdown.png';
import { ErrorMessage } from 'formik';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';

const BusinessInfo = (props: any) => {
  const { handleChange, values, touched, errors, setFieldValue ,handleBlur} = props;
  const [isLoading, setIsLoading] = useState(false);
  const animatedComponents = makeAnimated();

  const ServiceProvidedIn = countriesList.map((item:any,idx:number)=>{
    return {
      label:item?.name,
      value:item?.code,
    }
  })
  // Upload Registration certificate documents
  const handleUploadDocx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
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

  // Upload Gst certificate documents
  const handleUploadVatDocx = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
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

        const newState1 = structuredClone(values?.gst_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState1[idx].medias.pop()
        newState1.push(temp);
        toast.success('Uploaded');
        setFieldValue('gst_certificate', newState1);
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
    <div>
      <h3 className="info-title">Business Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Business Association Number</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="businessAssociationNumber"
          className="form-control custom-input"
          name="businessAssociationNumber"
          onChange={handleChange}
          value={values.businessAssociationNumber}
        />
        {errors.businessAssociationNumber && touched.businessAssociationNumber && errors.businessAssociationNumber && (
          <p className="text-danger">{errors?.businessAssociationNumber}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Service Provide in</span>
          <span className="form-label-required">*</span>
        </label>
        <Select
                      isMulti
                      name="serviceProvidedIn"
                      options={ServiceProvidedIn}
                      className="basic-multi-select"
                      classNamePrefix="select"
                      components={animatedComponents}
                      noOptionsMessage={({ inputValue }) =>
                        `No result found for "${inputValue}"`
                      }
                      value={
                        values?.ServiceProvidedIn
                      }
                      onChange={(selectedOptions) => {
                        setFieldValue('serviceProvidedIn', selectedOptions);
                      }}
                      onBlur={handleBlur('serviceProvidedIn')}
                    />

                    <ErrorMessage
                      name="serviceProvidedIn"
                      component="p"
                      className="mt-2 text-danger"
                    />
        {/* <input
          type="text"
          id="business_name"
          className="form-control custom-input"
          name="business_name"
          onChange={handleChange}
          value={values.business_name}
        />
        {errors.business_name &&
          touched.business_name &&
          errors.business_name && (
            <p className="text-danger">{errors?.business_name}</p>
          )} */}
      </div>
      <h3 className="info-title">Registration Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Registered Business Name</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="business_name"
          className="form-control custom-input"
          name="business_name"
          onChange={handleChange}
          value={values.business_name}
        />
        {errors.business_name &&
          touched.business_name &&
          errors.business_name && (
            <p className="text-danger">{errors?.business_name}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Registered Business Address</span>
        </label>
        <h5 className="title-disclaimer">
          Enter the company address shown on your business registration. If
          there is a discrepancy with the official records, you will be required
          to provide supporting documents.
        </h5>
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
            // onBlur={handleBlur}
            value={values.country}
          >
            <option value="">Select</option>
            {countriesList?.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>
          <img src={dropdown.src} className="dropdown-icon" alt="dropdown" />
        </div>

        {errors.country && touched.country && errors.country && (
          <p className="text-danger">{errors?.country}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Address Line</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="address_line"
          className="form-control custom-input"
          name="address_line"
          onChange={handleChange}
          value={values.address_line}
        />
        {errors.address_line && touched.address_line && errors.address_line && (
          <p className="text-danger">{errors?.address_line}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Province/State</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="state"
          className="form-control custom-input"
          name="state"
          onChange={handleChange}
          value={values.state}
        />
        {errors.state && touched.state && errors.state && (
          <p className="text-danger">{errors?.state}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">City</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="city"
          className="form-control custom-input"
          name="city"
          onChange={handleChange}
          value={values.city}
        />
        {errors.city && touched.city && errors.city && (
          <p className="text-danger">{errors?.city}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Zip/Postal Code</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="zipcode"
          className="form-control custom-input"
          name="zipcode"
          onChange={handleChange}
          value={values.zipcode}
        />
        {errors.zipcode && touched.zipcode && errors.zipcode && (
          <p className="text-danger">{errors?.zipcode}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">
            Business Registration Certificate
          </span>
          <span className="form-label-required">*</span>
        </label>
        <h5 className="title-disclaimer">
          Please upload up to three scanned documents or high resolution as
          .png, .jpeg or .pdf smaller than 5MB
        </h5>
      </div>
      <div>
        <div className="d-flex gap-2 cursor-pointer flex-wrap">
          <input
            id={'idx_reg'}
            type="file"
            disabled={isLoading}
            style={{ display: 'none' }}
            accept=".png, .jpeg,.pdf"
            onChange={(e) => handleUploadDocx(e)}
          />
          {values?.reg_certificate?.length < 3 && (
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
          {values?.reg_certificate?.length < 3 && (
            <label
              htmlFor={'idx_reg'}
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
          )}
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
                      const updatedMedias = values?.reg_certificate?.filter(
                        (item: any, ind: any) => ind !== i
                      );
                      setFieldValue('reg_certificate', updatedMedias);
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
                      const updatedMedias = values?.reg_certificate?.filter(
                        (item: any, ind: any) => ind !== i
                      );
                      setFieldValue('reg_certificate', updatedMedias);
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
            <p className="text-danger">{errors?.reg_certificate}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">
            Business Registration Number
          </span>
        </label>
        <input
          type="text"
          id="reg_number"
          className="form-control custom-input"
          name="reg_number"
          onChange={handleChange}
          value={values.reg_number}
        />
        {errors.reg_number && touched.reg_number && errors.reg_number && (
          <p className="text-danger">{errors?.reg_number}</p>
        )}
      </div>
      <h3 className="info-title">Tax Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">VAT/GST applicable</span>
        </label>
        <h5 className="title-disclaimer">
          Value-added ("VAT") and Goods and Services Tax ("GST") are indirect
          taxes that are commonly levied on the sales of goods and provision of
          services by the local tax authorities. If you are a VAT/GST registered
          company/person in your jurisdiction, please select "Yes" and provide
          your VAT/GST registration number and VAT/GST certificate for your
          record. If you are only an income taxpayer and haven't registered
          VAT/GST in yourjurisdiction, or no VAT/GST is levied in your
          jurisdiction, please select "No".
        </h5>
      </div>
      <div className="mb-4">
        <div className="form-check form-check-inline">
          <input
            className="form-check-input"
            onChange={(e) => {
              setFieldValue('gst_yes', 'True');
              setFieldValue('gst_no', 'False');
            }}
            type="radio"
            checked={values?.gst_yes === 'True'}
            name="gst_yes"
            id="customRadio"
            value="True"
          />
          <label className="form-check-label" htmlFor="customRadio">
            Yes
          </label>
        </div>
        <div className="form-check form-check-inline">
          <input
            className="form-check-input"
            onChange={(e) => {
              setFieldValue('gst_no', 'True');
              setFieldValue('gst_yes', 'False');
            }}
            type="radio"
            checked={values?.gst_no === 'True'}
            name="gst_no"
            id="customRadio"
            value="True"
          />
          <label className="form-check-label" htmlFor="customRadio">
            No
          </label>
        </div>
      </div>
      {values?.gst_yes === 'True' && (
        <>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">
                VAT/GST Registration Number
              </span>
            </label>
            <input
              type="text"
              id="gst_number"
              className="form-control custom-input"
              name="gst_number"
              onChange={handleChange}
              value={values.gst_number}
            />
            {errors.gst_number && touched.gst_number && errors.gst_number && (
              <p className="text-danger">{errors?.gst_number}</p>
            )}
          </div>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">VAT/GST Certificate</span>
            </label>
            <div className="d-flex gap-2 cursor-pointer flex-wrap">
              <input
                id={'idxd_vat'}
                type="file"
                disabled={isLoading}
                style={{ display: 'none' }}
                accept="application/pdf,application/vnd.ms-excel"
                onChange={(e) => handleUploadVatDocx(e)}
              />
              <label
                htmlFor={'idxd_vat'}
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
                htmlFor={'idxd_vat'}
                style={{ cursor: 'pointer' }}
                className="bg-white d-block w-100"
              >
                <p className="upload-text">Upload</p>
              </label>
              {values?.gst_certificate?.map((media: any, i: any) => (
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
                          const updatedMedias = values?.gst_certificate?.filter(
                            (item: any, ind: any) => ind !== i
                          );
                          setFieldValue('gst_certificate', updatedMedias);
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
                          const updatedMedias = values?.gst_certificate?.filter(
                            (item: any, ind: any) => ind !== i
                          );
                          setFieldValue('gst_certificate', updatedMedias);
                        }}
                      ></i>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default BusinessInfo;
