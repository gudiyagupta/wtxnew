import React from 'react';

const NoDataFound = () => {
  return (
    <div className="d-flex flex-column align-items-center p-10">
      <img
        src="https://lynethhealthcare.in/images/no-product.png"
        alt="no-data"
        className="no-data-found"
      />
      <h2>No Products Found !</h2>
    </div>
  );
};

export default NoDataFound;
