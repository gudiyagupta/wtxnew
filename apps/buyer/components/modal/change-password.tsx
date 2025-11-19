import { useMutation } from '@apollo/client';
import React, { useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

import { BUYER_CHANGE_PASSWORD } from 'apps/buyer/graphql/mutation/auth';
import changePasswordValidationSchema from 'apps/buyer/validations/changePasswordValidation';
import RightSidebarModal from './RightSidebarModal';

const ForgotPassword = (props: any) => {
  const [show, setShow] = useState({
    old: false,
    new: false,
    confirm: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [changePassword] = useMutation(BUYER_CHANGE_PASSWORD);

  const toggleVisibility = (field: 'old' | 'new' | 'confirm') => {
    setShow((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleRaiseRequest = async (values: any) => {
    try {
      setIsLoading(true);
      if (
        values.oldPassword === '' ||
        values.newPassword === '' ||
        values.confirmPassword === ''
      ) {
        setIsLoading(false);
        return toast.error('All field are mandatory');
      }
      if (values.newPassword !== values.confirmPassword) {
        setIsLoading(false);
        return toast.error(
          'New Password and Confirm New Password does not match'
        );
      }
      const { data } = await changePassword({
        variables: {
          input: {
            email: props?.email,
            oldPassword: values.oldPassword,
            newPassword: values.newPassword,
          },
        },
      });
      if (!data?.changePassword?.success)
        toast.error(data?.changePassword?.message);
      else {
        toast.success(data?.changePassword?.message);
        props.onClose();
      }
    } catch (err: any) {
      toast.error(err.message);
    }
    setIsLoading(false);
  };

  return (
    <RightSidebarModal
      open
      onClose={props.onClose}
      title="Change Password"
      description="Update your password to keep your account secure."
    >
      <Formik
        initialValues={{
          oldPassword: '',
          newPassword: '',
          confirmPassword: '',
        }}
        enableReinitialize
        onSubmit={(values) => {
          handleRaiseRequest(values);
        }}
        validationSchema={changePasswordValidationSchema}
      >
        {({ values, errors, touched, handleChange, handleSubmit }) => (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label className="form-label-custom" htmlFor="oldPassword">
                <span className="form-label-custom">
                  Current Password <span className="form-label-required">*</span>
                </span>
              </label>
              <div className="input-group flex-nowrap">
                <input
                  type={show.old ? 'text' : 'password'}
                  id="oldPassword"
                  className="form-control custom-input border-end-0"
                  placeholder="Current Password"
                  name="oldPassword"
                  disabled={isLoading}
                  onChange={handleChange}
                  value={values.oldPassword}
                />
                <span
                  onClick={(event) => {
                    event.preventDefault();
                    toggleVisibility('old');
                  }}
                  className="input-group-text cursor-pointer forgot-password bg-transparent"
                  id="addon-wrapping"
                  style={{ backgroundColor: '#fff' }}
                >
                  <i
                    className={`feather-icon icon-${
                      !show?.old ? 'eye-off' : 'eye'
                    } me-2 eyeIcon`}
                  ></i>
                </span>
              </div>
              {errors.oldPassword && touched.oldPassword && (
                <p className="text-danger mb-0">{errors?.oldPassword}</p>
              )}
            </div>

            <div>
              <label className="form-label-custom" htmlFor="newPassword">
                <span className="form-label-custom">
                  New Password <span className="form-label-required">*</span>
                </span>
              </label>
              <div className="input-group flex-nowrap">
                <input
                  type={show.new ? 'text' : 'password'}
                  disabled={isLoading}
                  id="newPassword"
                  className="form-control custom-input border-end-0"
                  placeholder="New Password"
                  name="newPassword"
                  onChange={handleChange}
                  value={values.newPassword}
                />
                <span
                  onClick={(event) => {
                    event.preventDefault();
                    toggleVisibility('new');
                  }}
                  className="input-group-text cursor-pointer forgot-password bg-transparent"
                  id="addon-wrapping"
                >
                  <i
                    className={`feather-icon icon-${
                      !show?.new ? 'eye-off' : 'eye'
                    } me-2 eyeIcon`}
                  ></i>
                </span>
              </div>
              {errors.newPassword && touched.newPassword && (
                <p className="text-danger mb-0">{errors?.newPassword}</p>
              )}
            </div>

            <div>
              <label className="form-label-custom" htmlFor="confirmPassword">
                <span className="form-label-custom">
                  Confirm New Password{' '}
                  <span className="form-label-required">*</span>
                </span>
              </label>
              <div className="input-group flex-nowrap">
                <input
                  type={show.confirm ? 'text' : 'password'}
                  id="confirmPassword"
                  disabled={isLoading}
                  className="form-control custom-input border-end-0"
                  placeholder="Confirm Password"
                  name="confirmPassword"
                  onChange={handleChange}
                  value={values.confirmPassword}
                />
                <span
                  onClick={(event) => {
                    event.preventDefault();
                    toggleVisibility('confirm');
                  }}
                  className="input-group-text cursor-pointer forgot-password bg-transparent"
                  id="addon-wrapping"
                >
                  <i
                    className={`feather-icon icon-${
                      !show?.confirm ? 'eye-off' : 'eye'
                    } me-2 eyeIcon`}
                  ></i>
                </span>
              </div>
              {errors.confirmPassword && touched.confirmPassword && (
                <p className="text-danger mb-0">
                  {errors?.confirmPassword as string}
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-custom w-100"
              >
                {!isLoading ? (
                  'Update Password'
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

export default ForgotPassword;
