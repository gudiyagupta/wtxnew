import React from 'react';
import { Formik } from 'formik';

// Static imports
import CloseIcon from '../../assets/Close.png';

const Filters = (props: any) => {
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
              style={{ right: '10px', top: '10px' }}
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
                <div
                  className="row"
                >
                  <div className="col-md-6 col-lg-6 p-0">
                    <div className="mb-2">
                      <h2 className="sort-title">Payment Method</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="representative_yes"
                            checked
                            id="inlineRadio1"
                            value="Yes"
                            // onChange={(e) => {
                            //   setFieldValue('representative_yes', 'True');
                            //   setFieldValue('representative_no', 'False');
                            //   setPersonal(true);
                            // }}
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
                            name="representative_yes"
                            checked
                            id="inlineRadio1"
                            value="Yes"
                            // onChange={(e) => {
                            //   setFieldValue('representative_yes', 'True');
                            //   setFieldValue('representative_no', 'False');
                            //   setPersonal(true);
                            // }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Net Banking
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="representative_yes"
                            checked
                            id="inlineRadio1"
                            value="Yes"
                            // onChange={(e) => {
                            //   setFieldValue('representative_yes', 'True');
                            //   setFieldValue('representative_no', 'False');
                            //   setPersonal(true);
                            // }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Wallets
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="representative_yes"
                            checked
                            id="inlineRadio1"
                            value="Yes"
                            // onChange={(e) => {
                            //   setFieldValue('representative_yes', 'True');
                            //   setFieldValue('representative_no', 'False');
                            //   setPersonal(true);
                            // }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Offline
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className=''>
                <Formik
                  initialValues={{
                    reason: '',
                    description: '',
                    password: '',
                  }}
                  enableReinitialize
                  // validationSchema={addVehicleValidation}
                  onSubmit={(values) => {
                    console.log('values', values);
                    // toast.success('Success!');
                    props.onClose();
                    // handleLoginSubmit(values);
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
                            className="form-label-custom mt-2"
                            htmlFor="email"
                          >
                            <span className="form-label-custom">
                              Bank Name
                            </span>
                          </label>
                          <div className="input-group flex-nowrap">
                            <input
                              type="text"
                              id="password"
                              className="form-control custom-input"
                              // placeholder="email@example.com"
                              name="password"
                              onChange={handleChange}
                              // onBlur={handleBlur}
                              value={values.password}
                            />
                          </div>
                          {errors.password &&
                            touched.password &&
                            errors.password && (
                              <p className="text-danger">{errors?.password}</p>
                            )}
                        </div>
                        <div>
                          <label
                            className="form-label-custom mt-2"
                            htmlFor="email"
                          >
                            <span className="form-label-custom">
                              Transaction ID
                            </span>
                          </label>
                          <div className="input-group flex-nowrap">
                            <input
                              type="text"
                              id="password"
                              className="form-control custom-input"
                              // placeholder="email@example.com"
                              name="password"
                              onChange={handleChange}
                              // onBlur={handleBlur}
                              value={values.password}
                            />
                          </div>
                          {errors.password &&
                            touched.password &&
                            errors.password && (
                              <p className="text-danger">{errors?.password}</p>
                            )}
                        </div>
                        <div className="w-100">
                          <button
                            type="submit"
                            className="btn-custom mb-8 mt-6 w-100"
                            data-dismiss="modal"
                          >
                            Next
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
