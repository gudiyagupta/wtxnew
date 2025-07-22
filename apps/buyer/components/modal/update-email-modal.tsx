import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { toast } from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import Image from 'next/image';
import { Formik } from 'formik';
import emailValidation from '../../validations/emailValidation';
import { UPDATE_EMAIL } from '../../graphql/mutation';

const UpdateEmailModal = (props: any) => {
  const [updateEmail] = useMutation(UPDATE_EMAIL);
  const [loading, setLoading] = useState(false);

  const updateEmailHandler = async (values: any) => {
    setLoading(true);
    try {
      const { data } = await updateEmail({
        variables: {
          email: values.email,
        },
      });
      if (data?.updateEmail?.success) {
        // toast.success(data?.updateEmail?.message);
        props.onClose();
        props.setEmail(values.email);
        props.setOpenOtp(true);
      } else toast.error(data?.updateEmail?.message);
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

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
              style={{ right: '10px', top: '10px', zIndex: 200 }}
            >
              <Image
                src={CloseIcon}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div
              className="modal-body col-12 col-md-12 col-xl-12 w-100"
              style={{ padding: '30px 0px' }}
            >
              <div
                className="row w-100 col-12 col-md-6 col-xl-4 z-index-100 d-flex align-items-center justify-content-center rounded"
                style={{
                  margin: 0,
                }}
              >
                <h2 className="header-main-2 text-center">Update Email</h2>
                <div className="px-8">
                  <Formik
                    initialValues={{
                      email: '',
                    }}
                    enableReinitialize
                    validationSchema={emailValidation}
                    onSubmit={(values, { setSubmitting }) => {
                      updateEmailHandler(values);
                      //   submitForm(values);
                      // toast.success("Profile Created Successfully!")
                    }}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleChange,
                      handleBlur,
                      handleSubmit,
                      isSubmitting,
                      setFieldValue,
                      isValid,
                      dirty,
                      /* and other goodies */
                    }) => (
                      <form onSubmit={handleSubmit}>
                        <div className="mb-3 mt-2">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">
                              Enter your new Email Address
                            </span>
                            <span className="form-label-required">*</span>
                          </label>
                          <input
                            type="email"
                            id="email"
                            className="form-control custom-input"
                            name="email"
                            required
                            //   disabled={user?.email ? true : false}
                            onChange={handleChange}
                            value={values.email}
                          />
                          {errors.email && touched.email && errors.email && (
                            <p className="text-danger">{errors?.email}</p>
                          )}
                        </div>
                        <div className="d-flex justify-content-center mt-7">
                          <button
                            disabled={loading}
                            type="submit"
                            className="btn-filled w-40"
                          >
                            {!loading ? (
                              'Send OTP'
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
                        </div>
                      </form>
                    )}
                  </Formik>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateEmailModal;
