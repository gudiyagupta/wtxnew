
// custom
import CloseIcon from '../../assets/Close.png';

interface ModalHeaderProps {
  title: string;
  handleClose: () => void;
}

const ModalHeader: React.FC<ModalHeaderProps> = ({ title, handleClose }) => {
  return (
    <div>
      {/* close button */}
      <div className="d-flex justify-content-end m-2">
        <img
          src={CloseIcon.src}
          alt="close"
          className="cursor-pointer"
          onClick={handleClose}
        />
      </div>
      {/* modal title */}
      <div className="modal-header p-0 justify-content-center border-0">
        <h5 className="" id="exampleModalLongTitle ">
          {title}
        </h5>
      </div>
    </div>
  );
};

export default ModalHeader;
