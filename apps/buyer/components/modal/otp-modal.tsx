import React from 'react';

// Static imports
import Mango from '../../assets/Mango.png';
import CloseIcon from '../../assets/Close.png';
import Image from 'next/image';
import OtpPage from './otp';

const DetailsModal = ({
  backButton,
  successHandler,
  title,
  email,
  onClose,
}: any) => {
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
              style={{ right: '10px', top: '10px', zIndex: 200 }}
            >
              <Image
                src={CloseIcon}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>
            <div
              className="modal-body col-12 col-md-12 col-xl-12 w-100"
              style={{ padding: '10px 0px' }}
            >
              <div
                className="row w-100 col-12 col-md-6 col-xl-4 z-index-100 d-flex align-items-center justify-content-center rounded"
                style={{
                  margin: 0,
                }}
              >
                <OtpPage
                  title="Validate OTP"
                  backButton={backButton}
                  email={email}
                  successHandler={successHandler}
                  type="custom"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsModal;
