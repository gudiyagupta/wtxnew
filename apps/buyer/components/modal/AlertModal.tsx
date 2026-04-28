import CloseIcon from '../../assets/Close.png';

interface Props {
  successHandler: () => void;
  title: any;
  subtitle?: any;
  note?: any;
  btnName: any;
  handleClose?: () => void;
  image?: string;
}

const AlertModal = ({
  successHandler,
  title = '',
  subtitle = '',
  btnName = '',
  note = '',
  handleClose,
  image,
}: Props) => {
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
          <div className="modal-content position-relative p-4">
            {handleClose && (
              <div
                className="position-absolute"
                style={{ right: '10px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={handleClose}
                />
              </div>
            )}
            <div className="gap-2">
              <h2 className="text-center header-main-success-1">{title}</h2>
              {image && (
                <div className="text-center mb-3">
                  <img
                    src={image}
                    alt="modal-illustration"
                    style={{ maxHeight: '340px', objectFit: 'contain' }}
                  />
                </div>
              )}
              {subtitle && (
                <h4 className="text-center header-main-success-2 mt-3 fw-semibold">
                  {subtitle}
                </h4>
              )}
              {note && (
                <h6 className="text-center header-main-success-2 mt-3">
                  {note}
                </h6>
              )}
              <div className="d-grid gap-2">
                <button
                  type="submit"
                  onClick={successHandler}
                  className="btn-custom mt-6"
                >
                  {btnName}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertModal;
