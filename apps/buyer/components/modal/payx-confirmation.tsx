import React from 'react';

const PayxConfirmationModal = ({
  successHandler,
  PayxSuccessHandler,
  DirectBankSuccessHandler,
  title,
  subtitle,
  btnName1,
  btnName2,
  btnName3,
  btnName4,
  onClose,
  loading,
}: any) => {
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="modal-body" style={{ padding: '0px 30px' }}>
              <div className="col-lg-12 mx-auto bac position-relative">
                <div className="mb-4 mt-6">
                  <h2 className="text-center header-main-success-1">{title}</h2>
                  <h3 className="text-center header-main-success-2 mt-3">
                    {subtitle}
                  </h3>
                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      onClick={successHandler}
                      className="btn-custom mb-4 mt-6 w-50 bg-success"
                    >
                      {!loading ? (
                        btnName1
                      ) : (
                        <>
                          <span
                            className="spinner-border spinner-border-sm loader-btn"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span className="sr-only"> Loading...</span>
                        </>
                      )}
                    </button>
                    <button
                      type="submit"
                      onClick={PayxSuccessHandler}
                      className="btn-custom mb-4 mt-6 w-50 btn-btn-primary"
                    >
                      {btnName2}
                    </button>
                    <button
                      type="submit"
                     
                      onClick={DirectBankSuccessHandler}
                      className="btn-custom mb-4 mt-6 w-100 bg-info "
                    >
                      {btnName4}
                    </button>
                    <button
                      type="submit"
                      onClick={onClose}
                      className="btn-custom mb-4 mt-6 w-50 bg-danger"
                    >
                      {btnName3}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayxConfirmationModal;
