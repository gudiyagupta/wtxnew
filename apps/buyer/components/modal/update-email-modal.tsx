import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { Formik } from 'formik';

import emailValidation from '../../validations/emailValidation';
import { UPDATE_EMAIL } from '../../graphql/mutation';
import RightSidebarModal from './RightSidebarModal';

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
        props.onClose();
        props.setEmail(values.email);
        props.setOpenOtp(true);
      } else toast.error(data?.updateEmail?.message);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
    setLoading(false);
  };

  return (
    <RightSidebarModal
      open
      onClose={props.onClose}
      title="Update Email"
      description="Enter your new email address to receive a verification code."
    >
      <Formik
        initialValues={{
          email: '',
        }}
        enableReinitialize
        validationSchema={emailValidation}
        onSubmit={(values) => {
          updateEmailHandler(values);
        }}
      >
        {({ values, errors, touched, handleChange, handleSubmit }) => (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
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
                onChange={handleChange}
                value={values.email}
              />
              {errors.email && touched.email && errors.email && (
                <p className="text-danger mb-0">{errors?.email}</p>
              )}
            </div>
            <div className="d-flex justify-content-end pt-2">
              <button
                disabled={loading}
                type="submit"
                className="btn-filled px-4"
              >
                {!loading ? (
                  'Send OTP'
                ) : (
                  <>
                    <span
                      className="spinner-border spinner-border-sm loader-btn me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Loading...
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Formik>
    </RightSidebarModal>
  );
};

export default UpdateEmailModal;
