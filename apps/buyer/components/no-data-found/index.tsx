import React from 'react';

const NoDataFound = ({ type }: any) => {
  return (
    <div
      className={`d-flex flex-column align-items-center p-10 ${
        type === 'review' ? 'w-100 w-sm-30' : ''
      }`}
    >
      {/* <img
        src="https://lynethhealthcare.in/images/no-product.png"
        alt="no-data"
        className="no-data-found"
      /> */}
      <h4>Not {type === 'review' ? 'Reviews' : type} Found !</h4>
    </div>
  );
};

export default NoDataFound;
