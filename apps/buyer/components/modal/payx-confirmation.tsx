import { useQuery } from '@apollo/client';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import React from 'react';

const PayxConfirmationModal = ({
  successHandler,
  PayxSuccessHandler,
  DirectBankSuccessHandler,
  title,
  orderAmount,
  subtitle,
  btnName1,
  btnName2,
  btnName3,
  btnName4,
  onClose,
  loading,
}: any) => {
  const { loading: dataLoader, data } = useQuery(GET_PLATFORM_FEE, {
    variables: {},
  });
  const Feedetail = data?.getPlatFormFee?.data;
  const platformFeeItem = Feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  const trackerformFeeItem = Feedetail?.find(
    (fee: any) => fee.feeType === 'Tracker Fee'
  );
  const dsrFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'dsrFee');
  console.log('data', platformFeeItem);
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
                  {dataLoader ? (
                    <>
                      <div
                        className="d-flex justify-content-center align-items-center h-100"
                        style={{ minHeight: '300px' }}
                      >
                        <div
                          className="spinner-border primary"
                          role="status"
                        ></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="container py-5">
                        <div
                          className="card shadow rounded-4 mx-auto"
                          style={{ maxWidth: '400px' }}
                        >
                          <div className="card-body">
                            <h5 className="fw-bold mb-4">Price Breakdown</h5>
                            <ul className="list-unstyled mb-4">
                              <li className="d-flex justify-content-between">
                                <span>Order Amount</span>
                                <span>${orderAmount}</span>
                              </li>
                              {trackerformFeeItem?.feeValue > 0 && (
                                <li className="d-flex justify-content-between">
                                  <span>Tracker Fee</span>
                                  <span>$ {trackerformFeeItem?.feeValue}</span>
                                </li>
                              )}
                              {platformFeeItem?.feeValue > 0 && (
                                <li className="d-flex justify-content-between text-muted">
                                  <span>Platform Fee (2.5%)</span>
                                  <span>$ {platformFeeItem?.feeValue}</span>
                                </li>
                              )}
                              <hr />
                              <li className="d-flex justify-content-between fw-bold">
                                <span>To Pay</span>

                                <span>
                                  ${' '}
                                  {(
                                    parseFloat(orderAmount) +
                                    parseFloat(platformFeeItem?.feeValue) +
                                    parseFloat(trackerformFeeItem?.feeValue)
                                  ).toFixed(2)}
                                </span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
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
                    </>
                  )}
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
