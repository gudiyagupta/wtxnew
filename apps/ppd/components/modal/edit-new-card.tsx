import React, { useEffect, useState } from 'react';
import { Formik } from 'formik';
import CloseIcon from '../../assets/Close.png';

const Filters = (props: any) => {
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  return (
    <div>
      <div
        className="modal show d-block modal-color"
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="position-absolute div-position-abs">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Edit Card
              </h5>
            </div>
            <div className="modal-body modal-body-card">
              <div className="container">
                <div className="row">
                  <div className="col-md-12 col-lg-12 p-0">
                    <div className="mb-5 d-flex">
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          checked
                          id="inlineRadio1"
                          value="Yes"
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          Credit Card
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          id="inlineRadio1"
                          value="Yes"
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          Debit Card
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="">
                <Formik
                  initialValues={{
                    reason: '',
                    description: '',
                    password: '',
                  }}
                  enableReinitialize
                  onSubmit={(values) => {
                    console.log('values', values);
                    props.onClose();
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    setFieldValue,
                    handleSubmit,
                    isValid,
                    dirty,
                    /* and other goodies */
                  }) => (
                    <>
                      <form onSubmit={handleSubmit}>
                        <div>
                          <label
                            className="form-label-custom mt-4"
                            htmlFor="email"
                          >
                            <span className="form-label-custom">
                              Card Number
                            </span>
                          </label>
                          <div className="input-group flex-nowrap">
                            <input
                              type="text"
                              id="cardnum"
                              className="form-control custom-input"
                              name="cardnum"
                              onChange={handleChange}
                              value={'1546 4546 5789 6977'}
                            />
                          </div>
                          {errors.password &&
                            touched.password &&
                            errors.password && (
                              <p className="text-danger">{errors?.password}</p>
                            )}
                        </div>

                        <div className="container">
                          <div className="row">
                            <div
                              className={`col-lg-6 col-md-6 d-flex gap-2 col-sm-10 ps-0 pe-0 ${
                                screenWidth > 998 ? 'ps-0 pe-0' : ''
                              }`}
                            >
                              <div className="col-md-7 col-sm-8">
                                <label
                                  className="form-label-custom mt-4"
                                  htmlFor="email"
                                >
                                  <span className="form-label-custom">
                                    Valid Till
                                  </span>
                                </label>
                                <div className="input-group flex-nowrap gap-2">
                                  <div>
                                    <input
                                      type="text"
                                      id="month"
                                      className="form-control custom-input"
                                      placeholder="MM"
                                      name="month"
                                      value={'07'}
                                    />
                                  </div>
                                  <div>
                                    <input
                                      type="text"
                                      id="year"
                                      className="form-control custom-input"
                                      placeholder="YY"
                                      name="year"
                                      value={'2024'}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-4 col-sm-3">
                                <label
                                  className="form-label-custom mt-4"
                                  htmlFor="cvv"
                                >
                                  <span className="form-label-custom">CVV</span>
                                </label>
                                <div className="input-group flex-nowrap">
                                  <input
                                    type="password"
                                    id="cvv"
                                    className="form-control custom-input"
                                    name="cvv"
                                    value={'000'}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="col-md-6 col-sm-3"></div>
                          </div>
                        </div>

                        <div>
                          <label
                            className="form-label-custom mt-4"
                            htmlFor="email"
                          >
                            <span className="form-label-custom">
                              Card Holder Name
                            </span>
                          </label>
                          <div className="input-group flex-nowrap">
                            <input
                              type="text"
                              id="password"
                              className="form-control custom-input"
                              name="password"
                              onChange={handleChange}
                              value={'Lacey Wood'}
                            />
                          </div>
                          {errors.password &&
                            touched.password &&
                            errors.password && (
                              <p className="text-danger">{errors?.password}</p>
                            )}
                        </div>

                        <p className="remove-text">Remove Card</p>
                        <div className="w-100">
                          <button
                            type="submit"
                            className="btn-custom mb-8 mt-6 w-100"
                            data-dismiss="modal"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
