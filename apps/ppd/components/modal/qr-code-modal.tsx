import CloseIcon from '../../assets/Close.png';
import QRCode from 'react-qr-code';

const QRCodeModal = (props: any) => {
  return (
    <div className="modal-wrapper">
      <div
        className="modal show d-block"
        style={{
          background: ' #00000080',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999
        }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog  modal-dialog-centered modal-sm justify-content-center"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{ width: 300 }}
          >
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
            <div className="modal-header p-8">
              <QRCode
                value="https://en.m.wikipedia.org/wiki/Main_Page"
                size={256}
                viewBox={`0 0 256 256`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;
