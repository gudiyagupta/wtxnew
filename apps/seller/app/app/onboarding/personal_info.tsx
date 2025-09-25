import React from 'react';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import {
  handleNameBlur,
  positionDropdownValues,
} from 'apps/seller/utils/functions';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';

const PersonalInfo = (props: any) => {
  const { handleChange, values, touched, errors, setFieldValue, setPersonal } =
    props;

  // Id document Upload
  const handleChangeProfile = async (e: any) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (values.id_document.length >= 6) {
        toast.error('You can only upload up to 6 attachments.');
        return;
      }

      if (file.size === 0) {
        toast.error('File size must be greater than 0MB.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size should not exceed 10MB.');
        return;
      }
      const toastId = toast.loading('Uploading...');
      try {
        e.preventDefault();
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const imgUrl = url.split('?')[0];
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = imgUrl;
        setFieldValue('id_document', [...values.id_document, temp]);
        toast.success('Uploaded');
      } catch (error) {
        toast.error('Failed to Uploaded.Try Again !');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  // Applicant Id document upload
  const handleChangeProfile1 = async (e: any) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (values.applicant_id_document.length >= 6) {
        toast.error('You can only upload up to 6 attachments.');
        return;
      }

      if (file.size === 0) {
        toast.error('File size must be greater than 0MB.');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size should not exceed 10MB.');
        return;
      }
      const toastId = toast.loading('Uploading...');
      try {
        e.preventDefault();
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const imgUrl = url.split('?')[0];
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = imgUrl;
        setFieldValue('applicant_id_document', [
          ...values.applicant_id_document,
          temp,
        ]);
        toast.success('Uploaded');
      } catch (error) {
        toast.error('Failed to Uploaded.Try Again !');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  // Id/Applicant Id document removal
  const handleRemoveImage = (url: any, type: any) => {
    const updatedFiles = values[`${type}`].filter(
      (item: any) => item.url !== url
    );
    setFieldValue(type, updatedFiles);
  };

  return (
    <div>
      <h3 className="info-title">Personal Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">
            Are you the company representative who can legally act on company
            behalf?
          </span>
          <span className="form-label-required">*</span>
        </label>
        <h5 className="title-disclaimer mb-0">
          A company representative refers to an individual who is legally
          authorized pursuant to the applicable laws and regulations to manage
          and operate a business entity. He or she must be a person with one of
          the following job titles or its equivalent:
        </h5>
        <h5 className="title-disclaimer1">
          a) for a sole proprietorship, its sole proprietor and/or owner;
        </h5>
        <h5 className="title-disclaimer1">
          b) for a partnership, its partner;
        </h5>
      </div>
      <div className="mb-4">
        <div className="form-check form-check-inline">
          <input
            className="form-check-input"
            type="radio"
            name="representative_yes"
            checked={values?.representative_yes === 'True'}
            id="inlineRadio1"
            value="Yes"
            onChange={(e) => {
              setFieldValue('representative_yes', 'True');
              setFieldValue('representative_no', 'False');
              setPersonal(true);
            }}
          />
          <label className="form-check-label" htmlFor="inlineRadio1">
            Yes
          </label>
        </div>
        <div className="form-check form-check-inline">
          <input
            className="form-check-input"
            type="radio"
            name="representative_no"
            id="inlineRadio2"
            checked={values?.representative_no === 'True'}
            value="No"
            onChange={(e) => {
              setFieldValue('representative_no', 'True');
              setFieldValue('representative_yes', 'False');
              setPersonal(false);
            }}
          />
          <label className="form-check-label" htmlFor="inlineRadio2">
            No
          </label>
        </div>
      </div>
      {values.representative_no === 'True' && (
        <>
          <h3 className="info-title">Applicant Information | About You</h3>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Full Name</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="applicant_full_name"
              className="form-control custom-input"
              name="applicant_full_name"
              value={values.applicant_full_name}
              onChange={handleChange}
              onBlur={(e) => handleNameBlur(e, setFieldValue)}
            />
            {errors.applicant_full_name &&
              touched.applicant_full_name &&
              errors.applicant_full_name && (
                <p className="text-danger">{errors?.applicant_full_name}</p>
              )}
          </div>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Identity Document</span>
              <span className="form-label-required">*</span>
            </label>
            <h5 className="title-disclaimer">
              Please upload one of the following documents Passport, Driving
              License or Social Security Card
            </h5>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              accept="image/*,.pdf"
              width={100}
              type="file"
              id="profile12"
              onChange={(e) => handleChangeProfile1(e)}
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
            <label htmlFor="profile1" className="bg-white d-block w-0">
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2 flex-wrap">
              {values?.applicant_id_document.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img.url} target="_blank">
                      <img
                        alt="product_image"
                        src={img.url}
                        height={100}
                        width={160}
                        style={{
                          cursor: 'pointer',
                          objectFit: 'contain',
                          borderRadius: 7,
                        }}
                      />
                    </a>
                    <i
                      className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                      key={ind}
                      onClick={() =>
                        handleRemoveImage(img.url, 'applicant_id_document')
                      }
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {errors.applicant_id_document &&
            touched.applicant_id_document &&
            errors.applicant_id_document && (
              <p className="text-danger">{errors?.applicant_id_document}</p>
            )}
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">
                Identity Document Number
              </span>
              <span className="form-label-required">*</span>
              <Tooltip>Enter the number from the ID you uploaded</Tooltip>
            </label>
            <input
              type="text"
              id="applicant_id_document_number"
              className="form-control custom-input"
              name="applicant_id_document_number"
              onChange={handleChange}
              maxLength={30}
              value={values.applicant_id_document_number}
            />
            {errors.applicant_id_document_number &&
              touched.applicant_id_document_number &&
              errors.applicant_id_document_number && (
                <p className="text-danger">
                  {errors?.applicant_id_document_number}
                </p>
              )}
          </div>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="email">
              <span className="form-label-custom">Position</span>
              <span className="form-label-required">*</span>
            </label>
            <select
              className="form-control"
              name="applicant_position"
              onChange={handleChange}
              // onBlur={handleBlur}
              value={values.applicant_position}
            >
              <option value="">Select</option>
              {positionDropdownValues.map((item: any) => (
                <option value={item?.value}>{item?.label}</option>
              ))}
            </select>
            {errors.applicant_position &&
              touched.applicant_position &&
              errors.applicant_position && (
                <p className="text-danger">{errors?.applicant_position}</p>
              )}
          </div>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Email Address</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="email"
              id="applicant_email_address"
              className="form-control custom-input"
              name="applicant_email_address"
              onChange={handleChange}
              value={values.applicant_email_address}
            />
            {errors.applicant_email_address &&
              touched.applicant_email_address &&
              errors.applicant_email_address && (
                <p className="text-danger">{errors?.applicant_email_address}</p>
              )}
          </div>
        </>
      )}
      {/* { values.representative_yes === "True" && <> */}
      <h3 className="info-title">Company representative information</h3>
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
          value={values.full_name}
          onChange={handleChange}
          onBlur={(e) => handleNameBlur(e, setFieldValue)}
        />
        {errors.full_name && touched.full_name && errors.full_name && (
          <p className="text-danger">{errors?.full_name}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="email">
          <span className="form-label-custom">Position</span>
          <span className="form-label-required">*</span>
        </label>
        <select
          className="form-control"
          name="position"
          onChange={handleChange}
          // onBlur={handleBlur}
          value={values.position}
        >
          <option value="">Select</option>
          {positionDropdownValues.map((item: any) => (
            <option value={item?.value}>{item?.label}</option>
          ))}
        </select>
        {errors.position && touched.position && errors.position && (
          <p className="text-danger">{errors?.position}</p>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Business Email ID</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="email"
          id="email_address"
          className="form-control custom-input"
          name="email_address"
          onChange={handleChange}
          value={values.email_address}
        />
        {errors.email_address &&
          touched.email_address &&
          errors.email_address && (
            <p className="text-danger">{errors?.email_address}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Identity Document</span>
          <span className="form-label-required">*</span>
        </label>
        <h5 className="title-disclaimer">
          Please upload one of the following documents Passport, Driving License
          or Social Security Card
        </h5>
      </div>
      <div>
        <input
          name="image"
          style={{ display: 'none' }}
          className="form-control"
          accept="image/*,.pdf"
          width={100}
          type="file"
          id="profile1"
          onChange={(e) => handleChangeProfile(e)}
        />
        <label
          htmlFor="profile1"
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
        <label htmlFor="profile1" className="bg-white d-block w-0">
          <p className="upload-text">Upload</p>
        </label>
        <div className="d-flex gap-2 flex-wrap">
          {values?.id_document?.map((img: any, ind: any) => (
            <div key={img} className="mx-2 position-relative mb-3">
              <div className="d-flex gap-2">
                <a href={img.url} target="_blank">
                  <img
                    alt="product_image"
                    src={img?.url}
                    height={100}
                    width={160}
                    style={{
                      cursor: 'pointer',
                      objectFit: 'contain',
                      borderRadius: 7,
                    }}
                  />
                </a>
                <i
                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                  key={ind}
                  onClick={() => handleRemoveImage(img.url, 'id_document')}
                ></i>
              </div>
            </div>
          ))}
        </div>
      </div>
      {errors.id_document && touched.id_document && errors.id_document && (
        <p className="text-danger">{errors?.id_document}</p>
      )}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Identity Document Number</span>
          <span className="form-label-required">*</span>
          <Tooltip>Enter the number from the ID you uploaded</Tooltip>
        </label>
        <input
          type="text"
          id="id_document_number"
          className="form-control custom-input"
          name="id_document_number"
          onChange={handleChange}
          value={values.id_document_number}
        />
        {errors.id_document_number &&
          touched.id_document_number &&
          errors.id_document_number && (
            <p className="text-danger">{errors?.id_document_number}</p>
          )}
      </div>
      {/* </>} */}
    </div>
  );
};

export default PersonalInfo;
