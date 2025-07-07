interface Props {
  text?: string
  textClassName?: string
}

const NoDataFound: React.FC<Props> = ({ text = 'Data', textClassName = '' }) => {
  return (
    <div
      className={`d-flex flex-column align-items-center p-10 w-100 `}
    >
      {/* <img
        src="https://lynethhealthcare.in/images/no-product.png"
        alt="no-data"
        className="no-data-found"
      /> */}
      <p className={`${textClassName} fs-5`}>No {text} Found !</p>
    </div>
  );
};

export default NoDataFound;
