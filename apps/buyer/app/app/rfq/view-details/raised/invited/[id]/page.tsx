'use client';
import { useQuery } from '@apollo/client';
import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { toast } from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';
import 'react-datepicker/dist/react-datepicker.css';
import datepickerImage from '../../../../../../../assets/datepicker.png';
import ConfirmationModal from '../../../../../../../components/modal/confirmation-modal';
import { GET_RAISED_RFQ_DETAIL } from '../../../../../../../graphql/queries';
import Counter from '../../../../../../../components/cartCounter/cartCounter';
import CancelOpenRfq from '../../../../../../../components/modal/cancel-rfq-modal';
import { formatDecimalPrice } from '../../../../accepted-action-needed';
import { getFileType } from 'apps/buyer/utils/functions';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const RfqId: any = params.id;
  const [count, setCount] = useState(0);

  const { loading, data } = useQuery(GET_RAISED_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: RfqId,
        rfqType: 'Invited',
      },
    },
    skip: !RfqId,
  });
  const RaisedOpenDetail = data?.getRFQDetails?.data;

  useEffect(() => {
    setCount(RaisedOpenDetail?.quantity);
  }, [RaisedOpenDetail]);

  const initialState = {
    quantity: RaisedOpenDetail?.estimateTime || 'N/A',
    details: RaisedOpenDetail?.isSampleOrder
      ? RaisedOpenDetail?.sampleDescription
      : RaisedOpenDetail?.additionalNotes || 'N/A',
    integrity_tracker: RaisedOpenDetail?.integrityTracker,
    date: moment(RaisedOpenDetail?.expiryDate)
      .local()
      .format('MM/DD/YYYY HH:mm')
      .toString(),
    specification: '',
  };
  return (
    <Spinner show={loading}>
      <div className="table-tabs rounded rf-det-container position-relative">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mt-2"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">View Details</h5>
          </div>
        </div>
        <Formik
          initialValues={initialState}
          enableReinitialize
          onSubmit={(values) => {
            //
          }}
        >
          {({
            values,

            handleChange,
            setFieldValue,
            handleSubmit,
          }) => (
            <>
              <div className="p-5">
                <form>
                  <div className="mt-5 d-flex justify-content-between">
                    <div>
                      <h3 className="rfq-title">Product Details</h3>
                      <p className="rfq-title1">
                        Specify your purchase details and let the supplier know
                        your requirements.
                      </p>
                      <p className="rfq-title2">
                        {RaisedOpenDetail?.sellerName || 'N/A'}
                      </p>
                    </div>
                    {RaisedOpenDetail?.isSampleOrder && (
                      <div>
                        <button className="basic-button mt-2 mt-sm-0">
                          Sample Product
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="row">
                    <div className="col-4 col-md-2">
                      <img
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null; // prevents looping
                          currentTarget.src =
                            'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                        }}
                        src={
                          RaisedOpenDetail?.productImage ||
                          'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                        }
                        alt={RaisedOpenDetail?.productName}
                        className="img-fluid rfq-image"
                      />
                    </div>
                    <div className="col-8 col-md-10">
                      <h6 className="rfq-title4">
                        {RaisedOpenDetail?.productName || 'N/A'}
                      </h6>
                      <p className="rfq-title5">
                        MOQ:{' '}
                        <b>
                          {RaisedOpenDetail?.minOrderQuantity}{' '}
                          {RaisedOpenDetail?.unit || 'N/A'}
                        </b>
                      </p>
                    </div>
                  </div>
                  <div className="counter-container mt-5">
                    <div className="container w-100 ps-10">
                      <div className="row w-100">
                        <div className="col-md-4 p-0 m-0"></div>
                        <div className="col-md-8 p-0 m-0 d-flex align-items-center justify-space-between flex-column flex-sm-row">
                          <h6 className="d-flex me-5 rfq-title3">
                            USD&nbsp;
                            {formatDecimalPrice(
                              RaisedOpenDetail?.productUnitPrice
                            )}
                            /
                            <p className="rfq-title1 m-0">
                              {RaisedOpenDetail?.unit || 'N/A'}
                            </p>
                          </h6>
                          {/* <Counter
                            price={
                              // product?.discountedPrice
                              //   ? product?.discountedPrice
                              //   : product?.unitPrice
                              null
                            }
                            setItemTotal={() => {
                              //
                            }}
                            count={count}
                            setCount={setCount}
                            disabled
                            ProductID={RfqId}
                            
                          /> */}
                          <div className="counter-value">{count}</div>
                          <h6 className="d-flex ms-5 me-5 rfq-title3">
                            USD{' '}
                            {formatDecimalPrice(
                              RaisedOpenDetail?.productUnitPrice *
                                RaisedOpenDetail?.quantity
                            )}
                          </h6>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mb-3 mt-3">
                    <label htmlFor="textarea-input" className="form-big-label">
                      {RaisedOpenDetail?.isSampleOrder
                        ? 'Customization details'
                        : 'Additional notes to seller'}
                    </label>
                    <textarea
                      name="details"
                      className="form-control mt-2"
                      id="textarea-input"
                      rows={5}
                      disabled
                      placeholder="Enter Description"
                      value={values.details}
                      onChange={handleChange}
                    />
                  </div>
                  {RaisedOpenDetail?.isSampleOrder &&
                    RaisedOpenDetail?.customizationDetails?.length > 0 && (
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            <b>Attached</b>
                          </span>
                        </label>
                        <div className="d-flex gap-2">
                          {RaisedOpenDetail?.customizationDetails?.map(
                            (item: any, index: any) => {
                              const fileType = getFileType(item?.url);
                              let fileIcon = '';

                              // Assign appropriate icons based on file type
                              if (fileType === 'image') {
                                fileIcon = item.url;
                              } else if (fileType === 'pdf') {
                                fileIcon =
                                  'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png';
                              } else if (fileType === 'doc') {
                                fileIcon =
                                  'https://cdn-icons-png.flaticon.com/512/3997/3997559.png';
                              }
                              return (
                                <>
                                  <a
                                    key={index}
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <img
                                      src={fileIcon}
                                      alt={
                                        fileType === 'image'
                                          ? 'attached-image'
                                          : fileType.toUpperCase()
                                      }
                                      height={100}
                                      width={100}
                                    />
                                  </a>
                                </>
                              );
                            }
                          )}
                        </div>
                      </div>
                    )}
                  <label className="form-small-label" htmlFor="textInput">
                    Integrity Tracker
                  </label>
                  <div className="mb-3">
                    <div className="form-check form-check-inline mt-2">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="integrity_tracker"
                        disabled
                        checked={values.integrity_tracker === true} // Check if the value matches 'Yes'
                        id="inlineRadio1"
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
                        disabled
                        name="integrity_tracker"
                        id="inlineRadio2"
                        checked={values.integrity_tracker === false} // Check if the value matches 'No'
                      />
                      <label
                        className="form-check-label-1"
                        htmlFor="inlineRadio1"
                      >
                        No
                      </label>
                    </div>
                  </div>
                  <div className="container w-100 p-0 m-0">
                    <div className="row w-100 p-0 m-0">
                      <div className="col-12 col-sm-5 m-0 p-0">
                        <div className="mb-3">
                          <label
                            className="form-small-label"
                            htmlFor="textInput"
                          >
                            Expected Ready for Pickup (Days)
                          </label>
                          <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            min={0}
                            disabled
                            className="form-control"
                            placeholder="Quantity"
                            value={values.quantity}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3 add-vehicle">
                          <label className="form-label" htmlFor="email">
                            <span className="form-small-label">
                              RFQ Expiry Date
                            </span>
                          </label>
                          <div className="w-100">
                            <label className="w-100">
                              <DatePicker
                                showIcon
                                disabled
                                showTimeSelect
                                timeFormat="HH:mm:ss"
                                timeIntervals={15}
                                name="reg_date"
                                dateFormat="DD/MM/YYYY HH:mm:ss"
                                icon={
                                  <img
                                    src={datepickerImage.src}
                                    alt="datepicker"
                                    className="cursor-pointer"
                                  />
                                }
                                value={values.date}
                                onChange={(e) => {
                                  setFieldValue('date', e);
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
                <button
                  type="submit"
                  onClick={() => setCancelOpen(true)}
                  className="btn-absol btn-save mt-1"
                >
                  Cancel RFQ
                </button>
              </div>
            </>
          )}
        </Formik>
        {open && (
          <ConfirmationModal
            title="Cancel Confirmation"
            subtitle="Are you sure you want to cancel this RFQ?"
            btnName1="Yes"
            btnName2="No"
            onClose={() => setOpen(false)}
            successHandler={() => {
              toast.success('RFQ cancelled successfully!');
              setOpen(false);
              setCancelOpen(false);
            }}
          />
        )}
        {cancelOpen && (
          <CancelOpenRfq
            rfqId={RaisedOpenDetail?.id}
            rfqType={'Invited'}
            onClose={() => setCancelOpen(false)}
            onOpen={() => {
              setOpen(true);
              setCancelOpen(false);
            }}
          />
        )}
      </div>
    </Spinner>
  );
}
