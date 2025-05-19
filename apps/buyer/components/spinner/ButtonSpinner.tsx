import React from 'react';

const ButtonSpinner = () => {
  return (
    <>
      <span
        className="spinner-border spinner-border-sm loader-btn me-1"
        role="status"
        aria-hidden="true"
      ></span>
      {/* <span className="sr-only">Loading...</span> */}
    </>
  );
};

export default ButtonSpinner;
