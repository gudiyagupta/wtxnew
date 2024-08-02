import React from 'react';

// Static imports
import CloseIcon from '../../assets/Close.png';
import QRCode from 'react-qr-code';

const PickupQr = (props: any) => {
  const { generateData } = props;
  const baseURL = 'https://www.npmjs.com/package/chart.js?activeTab=readme';
  const qrCodeURL = `${baseURL}&senderId=${generateData?.senderId}&poId=${generateData?.id}`;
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
            <div className="position-absolute close_icon cursor-pointer"  onClick={props.onClose} style={{zIndex:999}}>
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-body mt-5">
              <div className="col-lg-3 col-md-4 col-12 mb-lg-0 w-100">
                <div className="container" style={{height:500}}>
                  <div className="row h-100">
                    <div className="d-flex justify-content-center align-items-center">
                      <QRCode value={qrCodeURL} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PickupQr;
