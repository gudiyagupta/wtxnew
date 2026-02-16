import React from 'react';

const DEFAULT_MESSAGES: Record<string, string> = {
  Data: 'No data found',
  Product: 'No products found',
};

const NoDataFound = ({ message, type }: { message?: string; type?: string }) => {
  const displayMessage = message ?? (type && DEFAULT_MESSAGES[type]) ?? 'No data found';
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
      <h4>{displayMessage}</h4>
    </div>
  );
};

export default NoDataFound;
