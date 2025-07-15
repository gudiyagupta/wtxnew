import React from 'react';
import CloseIcon from '../../assets/Close.png';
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
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{
              height: '210px',
              width: '550px',
            }}
          >
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            ></div>
            {props?.title ? (
              <>
                <p className="text-center mt-8">
                  Please complete your{' '}
                  {GetVerificationStatus(buyerData?.businessType)} verification
                  to access all features.
                  <br />
                  To Complete {GetVerificationStatus(buyerData?.businessType)},
                  please click yes.
                </p>
              </>
            ) : (
              <>
                <p className="text-center mt-5">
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

            <div
              className="modal-body mb-9 mt-3"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-4 mb-2 w-25"
                  onClick={props.onClose}
                >
                  No
                </button>
                <button
                  className="btn-internal-5 mb-2 w-25"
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
    </div>
  );
};

export default AddressModal;
