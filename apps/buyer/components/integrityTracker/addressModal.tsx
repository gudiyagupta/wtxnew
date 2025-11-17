import React from 'react';
import {
  GetVerificationStatus,
  handleRequestKyc,
} from 'apps/buyer/utils/functions';
import { useMutation } from '@apollo/client';
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';

const AddressModal = (props: any) => {
  const [RequestKYC] = useMutation(REQUEST_KYC);
  const { onClose, buyerData } = props;
  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-dialog modal-dialog-centered warning-modal-dialog"
        role="document"
      >
        <div className="modal-content border-0 shadow-lg rounded-4 py-4 px-3 px-sm-4 position-relative warning-modal-content">
          <div className="modal-body px-2 px-sm-3 px-md-4">
            {props?.title ? (
              <>
                <p className="fw-semibold text-center mb-2 warning-title">
                  Please complete your{' '}
                  {GetVerificationStatus(buyerData?.businessType)} verification
                  to access all 
                  <br />
                 features. To Complete {GetVerificationStatus(buyerData?.businessType)},
                  please click yes.
                </p>
              </>
            ) : (
              <>
                <p className="fw-semibold text-center mb-2 warning-title">
                  {' '}
                  Please complete your{' '}
                  {GetVerificationStatus(buyerData?.businessType)} before
                  raising any Request
                  <br />
                  for Quotation (RFQ). To complete{' '}
                  {GetVerificationStatus(buyerData?.businessType)}, please click
                  yes.
                </p>
              </>
            )}

            <div className="d-flex flex-rowflex-sm-column align-items-center justify-content-center gap-3 mt-4">
              <button
                type="button"
                className="btn w-100 px-4 warning-secondary-button"
                onClick={props.onClose}
              >
                No
              </button>
              <button
                type="button"
                className="btn w-100 px-4 warning-primary-button"
                onClick={() => {
                  handleRequestKyc(RequestKYC);
                  onClose();
                }}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
