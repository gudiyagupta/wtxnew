import React, { useState } from 'react';
import { Formik } from 'formik';

// Static imports
import CloseIcon from '../../assets/Close.png';

const Filters = (props: any) => {
  const [paymentMethod, setPaymentMethod] = useState('Offline');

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
            <div
              className="position-absolute"
              style={{ right: '20px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Make Payment
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="container">
                <div className="row">
                  <div className="col-md-6 col-lg-6 p-0">
                    <div className="mb-2">
                      <h2 className="sort-title">Payment Method</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="payment_method"
                            value="Debit/Credit Card"
                            checked={paymentMethod === 'Debit/Credit Card'}
                            onChange={() =>
                              setPaymentMethod('Debit/Credit Card')
                            }
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Debit/Credit Card
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="payment_method"
                            value="Net Banking"
                            checked={paymentMethod === 'Net Banking'}
                            onChange={() => setPaymentMethod('Net Banking')}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio2"
                          >
                            Net Banking
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="payment_method"
                            value="Wallets"
                            checked={paymentMethod === 'Wallets'}
                            onChange={() => setPaymentMethod('Wallets')}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio3"
                          >
                            Wallets
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="payment_method"
                            value="Offline"
                            checked={paymentMethod === 'Offline'}
                            onChange={() => setPaymentMethod('Offline')}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio4"
                          >
                            Offline
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className={paymentMethod === 'Offline' ? 'd-block' : 'd-none'}
              >
                <div>
                  <label className="form-label-custom mt-2" htmlFor="bankName">
                    <span className="form-label-custom">Bank Name</span>
                  </label>
                  <input
                    type="text"
                    id="bankName"
                    className="form-control custom-input"
                    name="bankName"
                  />
                </div>
                <div>
                  <label
                    className="form-label-custom mt-2"
                    htmlFor="transactionID"
                  >
                    <span className="form-label-custom">Transaction ID</span>
                  </label>
                  <input
                    type="text"
                    id="transactionID"
                    className="form-control custom-input"
                    name="transactionID"
                  />
                </div>
              </div>

              <div className="w-100">
                <button type="submit" className="btn-custom mb-8 mt-6 w-100">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
