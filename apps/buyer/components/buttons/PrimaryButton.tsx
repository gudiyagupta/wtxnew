// custom
import ButtonSpinner from '../loader/ButtonSpinner';

// props
interface buttonProps {
  isLoading: boolean;
  btnText: string;
  mainClassName?: string;
  btnClassName?: string;
  widthClassName?: string;
}

const PrimaryButton: React.FC<buttonProps> = ({
  isLoading = false,
  btnText = '',
  mainClassName = '',
  btnClassName = '',
  widthClassName = 'w-30',
}) => {
  return (
    <>
      <div
        className={`d-flex justify-content-center align-items-center ${mainClassName}`}
      >
        <button
          type="submit"
          className={`btn-custom btn-custom-radius ${widthClassName} ${btnClassName}`}
          data-dismiss="modal"
          disabled={isLoading}
        >
          {!isLoading ? btnText : <ButtonSpinner />}
        </button>
      </div>
    </>
  );
};

export default PrimaryButton;
