import ButtonSpinner from '../spinner/ButtonSpinner';

// props
interface buttonProps {
  isLoading: boolean;
  btnText: string;
  btnClassName?: string;
  isDisable?: boolean;
}

const PrimaryButton: React.FC<buttonProps> = ({
  isLoading = false,
  btnText = '',
  btnClassName = '',
  isDisable = false,
}) => {
  return (
    <>
      <div className="d-flex justify-content-center align-items-center">
        <button
          type="submit"
          className={`btn-custom mt-6 w-30 ${btnClassName}`}
          data-dismiss="modal"
          disabled={isLoading || isDisable}
        >
          {!isLoading ? btnText : <ButtonSpinner />}
        </button>
      </div>
    </>
  );
};

export default PrimaryButton;
