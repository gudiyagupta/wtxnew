import QRCode from 'react-qr-code';
// Static imports
import CloseIcon from '../../assets/Close.png';

const ViewQRModal = (props: any) => {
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
          <div className="modal-content ">
            <div className="d-flex justify-content-end pt-2 pe-2 close_icon">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props?.onClose}
              />
            </div>
            <div className="modal-body ">
              <div className="col-lg-3 col-md-4 col-12 mb-lg-0 w-100">
                <div className="container">
                  <div className="row">
                    <div className="d-flex justify-content-center">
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

export default ViewQRModal;
