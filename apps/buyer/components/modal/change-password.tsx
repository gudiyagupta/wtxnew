import { useMutation } from '@apollo/client';
import React, { useMemo } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

import { BUYER_CHANGE_PASSWORD } from 'apps/buyer/graphql/mutation/auth';
import changePasswordValidationSchema from 'apps/buyer/validations/changePasswordValidation';
import RightSidebarModal from './RightSidebarModal';
import { DynamicFormFields, FieldConfig } from 'apps/buyer/components/common';

const ForgotPassword = (props: any) => {
  const [isLoading, setIsLoading] = React.useState(false);
  const [changePassword] = useMutation(BUYER_CHANGE_PASSWORD);

  // Define form fields configuration
  const formFields: FieldConfig[] = useMemo(() => [
    {
      name: 'oldPassword',
      label: 'Current Password',
      type: 'password',
      showLabel: false,
      isRequired: true,
      showPasswordToggle: true,
      fullWidth: true,
    },
    {
      name: 'newPassword',
      label: 'New Password',
      type: 'password',
      showLabel: false,
      isRequired: true,
      showPasswordToggle: true,
      fullWidth: true,
    },
    {
      name: 'confirmPassword',
      label: 'Confirm New Password',
      type: 'password',
      showLabel: false,
      isRequired: true,
      showPasswordToggle: true,
      fullWidth: true,
    },
  ], []);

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
            <DynamicFormFields
              fields={formFields}
              fieldSpacing="gap-3"
              layout="vertical"
              disabled={isLoading}
            />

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
