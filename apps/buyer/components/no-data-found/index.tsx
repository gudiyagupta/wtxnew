import React from 'react';

const NoDataFound = ({ type }: any) => {
  return (
    <div className={`d-flex flex-column align-items-center p-10 ${type === 'review' ? 'w-100 w-sm-30' : ''}`}>
      {/* <img
        src="https://lynethhealthcare.in/images/no-product.png"
        alt="no-data"
        className="no-data-found"
      /> */}
      <h2>No {type === 'review' ? 'Reviews' : 'Products'} Found !</h2>
    </div>
  );
};

export default NoDataFound;
