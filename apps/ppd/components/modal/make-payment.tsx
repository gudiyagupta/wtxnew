'use client';
import React, { useState } from 'react';
import { Formik } from 'formik';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import datepickerImage from '../../assets/datepicker.png';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import CloseIcon from '../../assets/Close.png';
import 'react-datepicker/dist/react-datepicker.css';

const Filters = (props: any) => {
  const [paymentMethod, setPaymentMethod] = useState('Offline');
  const [isLoading, setIsLoading] = useState(false);

  // Upload vehicle documents & images
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any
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
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Make Payment
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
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
                      <div className="container">
                        <div className="row">
                          <div className="col-md-6 col-lg-6 p-0">
                            <div className="mb-2">
                              <h2 className="sort-title">Payment Method</h2>
                              <div className="d-flex flex-column">
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="payment_method"
                                    value="Debit/Credit Card"
                                    checked={
                                      paymentMethod === 'Debit/Credit Card'
                                    }
                                    onChange={() =>
                                      setPaymentMethod('Debit/Credit Card')
                                    }
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Debit/Credit Card
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="payment_method"
                                    value="Net Banking"
                                    checked={paymentMethod === 'Net Banking'}
                                    onChange={() =>
                                      setPaymentMethod('Net Banking')
                                    }
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio2"
                                  >
                                    Net Banking
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="payment_method"
                                    value="Wallets"
                                    checked={paymentMethod === 'Wallets'}
                                    onChange={() => setPaymentMethod('Wallets')}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio3"
                                  >
                                    Wallets
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="payment_method"
                                    value="Offline"
                                    checked={paymentMethod === 'Offline'}
                                    onChange={() => setPaymentMethod('Offline')}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio4"
                                  >
                                    Offline
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className={
                          paymentMethod === 'Offline' ? 'd-block' : 'd-none'
                        }
                      >
                        <div>
                          <label
                            className="form-label-custom mt-2"
                            htmlFor="bankName"
                          >
                            <span className="form-label-custom">Bank Name</span>
                          </label>
                          <input
                            type="text"
                            id="bankName"
                            className="form-control custom-input"
                            name="bankName"
                          />
                        </div>
                        <div>
                          <label
                            className="form-label-custom mt-2"
                            htmlFor="transactionID"
                          >
                            <span className="form-label-custom">
                              Transaction ID
                            </span>
                          </label>
                          <input
                            type="text"
                            id="transactionID"
                            className="form-control custom-input"
                            name="transactionID"
                          />
                        </div>
                        <div className="add-vehicle">
                          <label
                            className="form-label-custom mt-1"
                            htmlFor="email"
                          >
                            <span className="form-label-custom">
                              Date of Payment
                            </span>
                          </label>
                          <label  className="w-100">
                            <DatePicker
                              showIcon
                              maxDate={moment().toDate()}
                              name="reg_date"
                              icon={
                                <img
                                  src={datepickerImage.src}
                                  alt="datepicker"
                                  className="cursor-pointer"
                                />
                              }
                              onChange={(e) => console.log(e)}
                            />
                          </label>
                        </div>
                        <div className="mb-3">
                          <label
                            className="form-label-custom mt-1"
                            htmlFor="name"
                          >
                            <span className="form-label-custom">
                              Attach Proof
                            </span>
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
                                  values.images,
                                  setFieldValue,
                                  'images'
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
                        </div>
                      </div>

                      <div className="w-100">
                        <button
                          type="submit"
                          className="btn-custom mb-8 mt-6 w-100"
                        >
                          Submit
                        </button>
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
  );
};

export default Filters;
