import React from 'react';

const NoDataFound = ({ message }: any) => {
  return (
    <div
      className={`d-flex flex-column align-items-center p-10 
       
      `}
    >
      {/* <img
        src="https://lynethhealthcare.in/images/no-product.png"
        alt="no-data"
        className="no-data-found"
      /> */}
      <h4>{message}</h4>
    </div>
  );
};

export default NoDataFound;
