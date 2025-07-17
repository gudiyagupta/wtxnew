import React from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import dropdown from '../../assets/dropdown.png';

const DiscontinueVehicle = ({
  title = 'Confirmation',
  msg = 'Are you sure you want to disable this driver?',
  onClose = () => console.log('clicked'),
  onSubmit = () => console.log('clicked submit'),
}) => {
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
                onClick={onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                {title}
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="mb-3 text-center">{msg}</div>
              <div className="text-center">
                <button
                  type="submit"
                  className="btn-custom mb-8 mt-6"
                  data-dismiss="modal"
                  onClick={onClose}
                  style={{ width: '100px', marginRight: 10 }}
                >
                  No
                </button>
                <button
                  type="submit"
                  className="btn-yes mb-8 mt-6"
                  data-dismiss="modal"
                  onClick={onSubmit}
                  style={{ width: '100px' }}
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

export default DiscontinueVehicle;
