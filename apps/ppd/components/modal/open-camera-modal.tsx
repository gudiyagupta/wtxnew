import React from 'react';

// Static imports
import CloseIcon from '../../assets/Close.png';

const OpenCameraModal = (props: any) => {
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080', zIndex: 99999 }}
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
              <h5 className="modal-header" id="exampleModalLongTitle"></h5>
            </div>
            <div
              className="modal-body open-camera-modal"
            >
              
              <h4 className='text-center'>Camera opens</h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenCameraModal;
