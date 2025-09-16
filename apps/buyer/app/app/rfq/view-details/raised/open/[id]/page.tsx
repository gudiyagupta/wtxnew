'use client';

import { useQuery } from '@apollo/client';
import { Formik } from 'formik';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import 'react-datepicker/dist/react-datepicker.css';

import ConfirmationModal from '../../../../../../../components/modal/confirmation-modal';
import { GET_RAISED_RFQ_DETAIL } from 'apps/buyer/graphql/queries';
import CancelOpenRfq from 'apps/buyer/components/modal/cancel-rfq-modal';
import { getFileType } from 'apps/buyer/utils/functions';
type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const RfqId: any = params.id;
  const { loading, data } = useQuery(GET_RAISED_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: RfqId,
        rfqType: 'Open',
      },
    },
    skip: !RfqId,
  });
  const RaisedOpenDetail = data?.getRFQDetails?.data;
  return (
    <Spinner show={loading}>
      <div className="table-tabs rounded rf-det-container position-relative mt-10 mt-md-0">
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
            <h5 className="back-button m-0">New Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={{
            name: RaisedOpenDetail?.productName || 'N/A',
            quantity: RaisedOpenDetail?.quantity || 'N/A',
            details: RaisedOpenDetail?.detailRequirements || 'N/A',
            unit: RaisedOpenDetail?.unit || 'N/A',
            integrity_tracker: RaisedOpenDetail?.integrityTracker,
          }}
          enableReinitialize
          onSubmit={(values) => {}}
        >
          {({
            values,

            handleChange,
            handleSubmit,
          }) => (
            <>
              <form onSubmit={handleSubmit}>
                <div className="container mt-5">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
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
                          disabled
                          className="form-control custom-input"
                          name="full_name"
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
                            type="text"
                            id="quantity"
                            disabled
                            className="form-control custom-input w-50 me-2"
                            name="quantity"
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
                              disabled
                            >
                              <option value={RaisedOpenDetail?.unit || 'N/A'}>
                                {RaisedOpenDetail?.unit || 'N/A'}
                              </option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <div className="mb-3 mt-3">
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
                          disabled
                          placeholder="Enter Description"
                          value={values.details}
                          onChange={handleChange}
                        />
                      </div>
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
                      {RaisedOpenDetail?.attachments?.length > 0 && (
                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              <b>Attached</b>
                            </span>
                          </label>
                          <div className="d-flex">
                            {RaisedOpenDetail?.attachments?.map(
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
                    </div>
                  </div>
                  <button
                    onClick={() => setCancelOpen(true)}
                    className="btn-absol btn-save mt-1"
                  >
                    Cancel RFQ
                  </button>
                </div>
              </form>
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
            rfqType={'Open'}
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
