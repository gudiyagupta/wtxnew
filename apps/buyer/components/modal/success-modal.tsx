/* eslint-disable @typescript-eslint/no-empty-function */
import React from 'react';

interface IProps {
    backButton: any
    successHandler: any
    title: any
    subtitle: any
    btnName: any
  }
  

const OtpPage = ({ successHandler, title, subtitle, btnName } : IProps) => {

    return (
        <div className="col-lg-11 mx-auto bac position-relative">
        <div
            className="d-flex align-items-center justify-content-center mt-8 cursor-pointer"
        >
            <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-q7g6ha35tk.png" width="500" alt="" className="success-tick" />
        </div>
        <div className="mb-4 mt-6">
            <h2 className="text-center header-main-success-1">{title}</h2>
            <h3 className="text-center header-main-success-2 mt-3">{subtitle}</h3>
            <div className="d-grid gap-2">
                <button
                    type="submit"
                    onClick={successHandler}
                    className="btn-custom mb-4 mt-6"
                >
                    {btnName}
                </button>
            </div>
        </div>
        </div>
    );
};

export default OtpPage;
