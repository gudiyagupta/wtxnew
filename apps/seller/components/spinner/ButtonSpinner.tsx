import React from 'react';

const ButtonSpinner = () => {
  return (
    <>
      <div className="d-flex justify-content-center">
        <span
          className="spinner-border spinner-border-sm loader-btn me-1"
          role="status"
          aria-hidden="true"
        ></span>
        <span className="sr-only">Loading...</span>
      </div>
    </>
  );
};

export default ButtonSpinner;
