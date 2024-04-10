import React from 'react';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import dropdown from '../../assets/dropdown.png';

const CancelPoOrder = (props: any) => {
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
              style={{ right: '20px', top: '10px' }}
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
                Request for Cancelling Order
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form
                  role="search"
                >
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Reason</span>
                    </label>
                    <div className='custom-select-dropdown'>
                    <select
                      className="form-control"
                      name="position"
                    >
                      <option value="">Select</option>
                      <option value="C2">Position 1</option>
                      <option value="C3">Position 2</option>
                    </select>
                    <img
                          src={dropdown.src}
                          className="dropdown-icon"
                          alt="dropdown"
                        />
                    </div>
                    
                  </div>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Description</span>
                    </label>
                    <input
                      type="text"
                      id="company_description"
                      className="form-control custom-input modal-description"
                      name="company_description"
                    />
                  </div>
                  <div className="w-100">
                    <button
                      type="submit"
                      className="btn-custom mb-8 mt-6 w-100"
                      data-dismiss="modal"
                    >
                    Submit  
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancelPoOrder;
