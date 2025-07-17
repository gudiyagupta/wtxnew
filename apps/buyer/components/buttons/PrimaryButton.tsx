// custom
import ButtonSpinner from '../loader/ButtonSpinner';

// props
interface buttonProps {
  isLoading: boolean;
  btnText: string;
  mainClassName?: string;
  btnClassName?: string;
}

const PrimaryButton: React.FC<buttonProps> = ({
  isLoading = false,
  btnText = '',
  mainClassName = '',
  btnClassName = '',
}) => {
  return (
    <>
      <div
        className={`d-flex justify-content-center align-items-center ${mainClassName}`}
      >
        <button
          type="submit"
          className={`btn-custom w-30 ${btnClassName}`}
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
