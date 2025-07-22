import ButtonSpinner from '../loader/ButtonSpinner';

// props
interface buttonProps {
  isLoading: boolean;
  btnText: string;
  btnClassName?: string;
}

const PrimaryButton: React.FC<buttonProps> = ({
  isLoading,
  btnText,
  btnClassName,
}) => {
  return (
    <>
      <div className="d-flex justify-content-center align-items-center">
        <button
          type="submit"
          className={`btn-custom mt-6 w-30 ${btnClassName}`}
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
