'use client';

import { useMutation, useQuery } from '@apollo/client';
import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import ReactDatePicker from 'react-datepicker';

// Static imports
import ToolTip from '../../../../components/tooltip/variant';
import { GET_PROFILE_INFO, RAISE_OPEN_RFQ } from '../../../../graphql/queries';
import SucessModal from '../../../../components/modal/success-modal';
import datepickerImage from '../../../../assets/datepicker.png';

// css
import 'react-datepicker/dist/react-datepicker.css';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import { getKycStatus } from 'apps/buyer/utils/functions';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQSELLER_RAISEDRFQ } from 'apps/buyer/constants/mix_panel_constant';
import { PROHIBITED_CHARS_REGEX } from 'apps/buyer/constants/regex';
import Cookies from 'js-cookie';
import axios from "axios";
import { PUBLIC_AI_TOP_MATCH } from 'apps/buyer/constants/env';

const ViewRaisedDetails = () => {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
    const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [openTracker, setOpenTracker] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [createOpenRFQ] = useMutation(RAISE_OPEN_RFQ);
  const [loading, setLoading] = useState(false);
  const [profileAddress, setrofileAddress] = useState<any>();
  const [productName, setProductName] = useState('');
  const [error, setError] = useState('');

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
     const Token = Cookies.get('accessToken') || '';
    setBuyerId(userID);
    setToken(Token)
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });
  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
    getBuyerID();
  }, []);
  const matchTopRfq = async (values:any,rfqId:any) => {
  try {
    const response = await axios.post(
      `${PUBLIC_AI_TOP_MATCH}rfq/match`,
      {
        productName: productName,
        quantity: Number(values.quantity),
        unit: values?.unit,
        detailRequirements: values.detailRequirements,
        expiryDate: values.expiryDate,
        createdAt: new Date().toISOString(),
        id: rfqId,
      },
      {
        headers: {
          "Content-Type": "application/json",
          // Add auth token if required
          Authorization: `${token}`
        },
      }
    );
     console.log("response",response)
     setOpen(true);;
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    throw error;
  }
};

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const maxFiles = 6;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('The selected file is empty. Please upload a valid file.');
        return;
      }

      if (file.size > maxFileSize) {
        toast.error(
          'One or more files exceed the 10 MB size limit. Please upload smaller files.'
        );
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error(
          'Unsupported file type detected. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.'
        );
        return;
      }

      if (values.attachments.length >= maxFiles) {
        toast.error('You can upload a maximum of 6 files.');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const fileExt = file.name.split('.').pop();
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newAttachments = structuredClone(values?.attachments || []);
        const newFile: any = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        newAttachments.push(newFile);
        setFiles(newAttachments);
        setFieldValue('attachments', newAttachments);
        toast.success('Uploaded');
      } catch (error) {
        toast.error(
          'File upload failed. Please check your file format and size, then try again.'
        );
      } finally {
        setIsLoading(false);
        toast.dismiss(toastId);
      }
    }
  };

  const handleProductNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 50) {
      setProductName(value);
      setError('');
      if (PROHIBITED_CHARS_REGEX.test(value)) {
        setError(
          'Special characters like !, $, ?, etc., are not allowed in product names.'
        );
      }
    } else {
      setError('Product name must not exceed 50 characters.');
    }
  };

  // Showing the status of kyc/kyb to user
  useEffect(() => {
    if (buyerData && getKycStatus(buyerData.kyc)) {
      setShowAddressPopup(true);
    }
  }, [buyerData]);
  const handleRaiseRequest = async (values: any) => {
    try {
      if (getKycStatus(buyerData?.kyc)) {
        setShowAddressPopup(true);
        return;
      }
      setLoading(true);
      const { data } = await createOpenRFQ({
        variables: {
          input: {
            title: productName,
            productName: productName,
            quantity: Number(values.quantity),
            unit: values?.unit,
            detailRequirements: values.detailRequirements,
            integrityTracker: values?.integrityTracker === 'Yes' ? true : false,
            attachments: files,
            expiryDate: values.expiryDate,
          },
        },
      });
      trackMixpanelEvent(BUYER_RFQSELLER_RAISEDRFQ, {
        status: data?.createOpenRFQ?.success,
      });
      if (data?.createOpenRFQ?.success) {
        toast.success('Open RFQ Raised Successfully!');
        matchTopRfq(values,data?.createOpenRFQ?.rfqId)
      } else {
        toast.error(data?.createOpenRFQ?.message);
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  return (
    <>
      <div className="table-tabs rounded rf-det-container position-relative mt-10 mt-md-0">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mt-1"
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
            detailRequirements: '',
            integrityTracker: 'Yes',
            productName: '',
            quantity: '',
            attachments: [],
            unit: '',
            expiryDate: '',
          }}
          enableReinitialize
          onSubmit={(values) => {
            handleRaiseRequest(values);
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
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
                          id="productName"
                          placeholder="Enter Product Name"
                          className="form-control custom-input"
                          name="productName"
                          onChange={handleProductNameChange}
                          value={productName}
                          required
                        />
                        {error && (
                          <div className="text-danger mt-1">{error}</div>
                        )}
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
                            id="quantity"
                            className="form-control custom-input w-50 me-2"
                            name="quantity"
                            placeholder="Enter Source Quantity"
                            type="number"
                            value={values.quantity}
                            min="1"
                            max="9999999999"
                            step="1"
                            required
                            onChange={(e) => {
                              const inputValue = e.target.value;
                              // Check if the input is not negative
                              if (
                                inputValue === '' ||
                                (parseInt(inputValue) >= 1 &&
                                  parseInt(inputValue) <= 9999999999)
                              ) {
                                setFieldValue('quantity', inputValue);
                              }
                            }}
                            onKeyDown={(event) => {
                              if (event.key == '.' || event.key === '-') {
                                event.preventDefault();
                              }
                            }}
                          />
                          <div className="custom-select-dropdown w-50">
                            <select
                              className="form-control"
                              name="unit"
                              onChange={handleChange}
                              value={values.unit || ''}
                              required
                            >
                              <option value="" disabled>
                                Select Type
                              </option>
                              <option value="tons">Tons</option>
                              <option value="kilograms">Kilograms</option>
                              <option value="meters">Meters</option>
                              <option value="units">Units</option>
                              <option value="liters">Litres</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <label className="form-label-custom mt-1" htmlFor="name">
                        <div className="d-flex align-items-center">
                          <span className="form-big-label me-2">
                            Integrity Tracker required?
                          </span>
                          <ToolTip text="aaa">
                            <div>
                              {/* <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span> */}
                              <p className="form-label-custom me-2">
                                The Integrity Tracker is a feature that ensures
                                the security and accuracy of your shipment data.
                                By opting in, you can:
                              </p>
                              <p className="form-label-custom me-2 m-0">
                                <b>Monitor Changes</b>: Keep track of any
                                modifications to your shipment details in
                                real-time.
                              </p>
                              <p className="form-label-custom me-2 m-0">
                                <b>Ensure Accuracy</b>: Verify that your data
                                remains consistent and unaltered from origin to
                                destination.
                              </p>
                              <p className="form-label-custom me-2 m-0">
                                <b>Receive Alerts</b>: Get immediate
                                notifications if any unexpected changes occur,
                                helping to prevent potential issues.
                              </p>
                              <p className="form-label-custom me-2 m-0">
                                <b>Maintain Records</b>: Access detailed logs
                                for auditing and compliance purposes.
                              </p>
                              <p className="form-label-custom me-2 mb-2 mt-2">
                                Opting in enhances the reliability of your
                                shipment information, providing peace of mind
                                and safeguarding your goods.
                              </p>
                              <p className="form-label-custom me-2">
                                Note: Opting for integrity tracker may result in
                                higher quotation amount
                              </p>
                            </div>
                          </ToolTip>
                        </div>
                        {/* <span className="form-label-required">*</span> */}
                      </label>
                      <div className="mb-3">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="integrityTracker"
                            value="Yes"
                            checked={values.integrityTracker === 'Yes'}
                            id="inlineRadio1"
                            onChange={(e) => {
                              setFieldValue('integrityTracker', 'Yes');
                              setOpenTracker(false);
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
                            name="integrityTracker"
                            value="No"
                            id="inlineRadio2"
                            checked={values.integrityTracker === 'No'}
                            onChange={(e) => {
                              setFieldValue('integrityTracker', 'No');
                              setOpenTracker(true);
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
                      name="detailRequirements"
                      className="form-control"
                      id="textarea-input"
                      rows={10}
                      placeholder="Enter Description"
                      value={values.detailRequirements}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Attachments
                    </label>
                    <p className="text-danger font-size-14">
                      Max file size: 10 MB. Types supported: .jpg, .jpeg, .png,
                      .pdf, .mp4. Maximum of 6 files can be uploaded.
                    </p>
                    <label
                      htmlFor={'idx_reg'}
                      // style={{ cursor: 'pointer' }}
                      className="bg-white d-block w-100"
                    ></label>
                    <div>
                      <div className="d-flex flex-column gap-2 flex-wrap">
                        <input
                          className="cursor-pointer"
                          id={'idx_reg'}
                          type="file"
                          disabled={isLoading}
                          style={{ display: 'none' }}
                          accept=".png, .jpeg,.pdf, .jpg, mp4"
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
                          <label className="bg-white d-block">
                            <p className="upload-text ms-2">Upload</p>
                          </label>
                        </>
                      </div>
                      <div className="d-flex flex-wrap gap-8 ">
                        {values?.attachments?.map((media: any, i: any) => (
                          <div key={i} className="mb-6 d-">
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
                                  className="bi bi-x-circle-fill px-1 bg-white rounded-circle position-absolute top-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );

                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            ) : media?.name?.toLowerCase().includes('doc') ||
                              media?.name?.toLowerCase().includes('docx') ? (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={
                                      'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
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
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            ) : (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="pdf"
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
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {errors.attachments &&
                        touched.attachments &&
                        errors.attachments && (
                          <p className="text-danger">{errors?.attachments}</p>
                        )}
                    </div>
                  </div>

                  <div className="mb-3 add-vehicle">
                    <label className="form-label" htmlFor="email">
                      <span className="form-small-label">RFQ Expiry Date</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="w-50">
                      <label className="w-100">
                        <ReactDatePicker
                          showIcon
                          required
                          showTimeSelect
                          timeFormat="HH:mm:ss"
                          timeIntervals={15}
                          minDate={new Date()}
                          autoComplete="off"
                          filterTime={(time) => {
                            const now = new Date();
                            const selectedDate = new Date(time);

                            const isToday =
                              selectedDate.toDateString() ===
                              now.toDateString();

                            // If today, allow only future times
                            if (isToday) {
                              return selectedDate.getTime() > now.getTime();
                            }

                            // If not today, allow all times
                            return true;
                          }}
                          // minDate=}
                          name="expiryDate"
                          dateFormat="dd/MM/YYYY HH:mm:ss"
                          icon={
                            <img
                              src={datepickerImage.src}
                              alt="datepicker"
                              className="cursor-pointer"
                            />
                          }
                          selected={
                            values.expiryDate
                              ? new Date(values.expiryDate)
                              : null
                          } // Set selected prop to value in Formik's state
                          onChange={(date: any) => {
                            const now = new Date();

                            const selected = new Date(date);

                            // If selected date is today and time is in the past, adjust to now
                            const isToday =
                              date.toDateString() === now.toDateString();
                            if (
                              isToday &&
                              selected.getTime() <= now.getTime()
                            ) {
                              date = new Date(now.getTime()); // Or add 5 mins if needed
                            } else if (!isToday) {
                              // Optional: Reset time to 00:00:00 for future dates
                              // selected.setHours(0, 0, 0, 0);s
                              date = selected;
                            }

                            setFieldValue('expiryDate', date);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className=" mt-5">
                    <button
                      className="btn-filled w-100 w-sm-20"
                      type="submit"
                      disabled={loading}
                    >
                      {!loading ? (
                        'Raise Open RFQ'
                      ) : (
                        <>
                          <span
                            className="spinner-border spinner-border-sm loader-btn"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span className="sr-only"> Loading...</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
              {openTracker && (
                <IntegrityTracker
                  onClose={() => setOpenTracker(false)}
                  setFieldValue={setFieldValue}
                  setOpenTracker={setOpenTracker}
                />
              )}
              {showAddressPopUp && (
                <AddressModal
                  onClose={() => setShowAddressPopup(false)}
                  buyerData={buyerData}
                />
              )}
            </>
          )}
        </Formik>
      </div>
      <>
        {open && (
          <SucessModal
            title="RFQ Raised Successfully!"
            btnName="Go back to RFQ Tab"
            successHandler={() => {
              router.back();
              setOpen(false);
              window.location.href = '/app/rfq';
            }}
          />
        )}
      </>
    </>
  );
};

export default ViewRaisedDetails;
