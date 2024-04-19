import React from 'react';

// Static imports
import CloseIcon from '../../assets/Close.png';

const PickupQr = (props: any) => {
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
            <div className="position-absolute close_icon">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header p-6 pb-2">
              <h5 className="mt-9" id="exampleModalLongTitle">
                Farm Name
              </h5>
              <div className="">
                <h5 className="" id="exampleModalLongTitle">
                  Add New Farm
                </h5>
                <input type="text" className="form-control" />
              </div>
            </div>

            <div className="modal-body">
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form role="search">
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom m-0" htmlFor="name">
                        <span className="form-label-custom">
                          USDA (FSA) Farm Number
                        </span>
                      </label>
                      <p className="m-0 p-0 modal_desc">
                        (Applicable for US farms only)
                      </p>
                    </div>
                    <div style={{ background: 'white', padding: '16px' }}>
                      {/* <QRCode /> */}
                    </div>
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

export default PickupQr;
