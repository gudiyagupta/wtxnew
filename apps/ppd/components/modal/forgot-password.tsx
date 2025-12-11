import { useMutation } from '@apollo/client';
import { useMemo, useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

import { CHANGE_PASSWORD } from '../../graphql/mutation/auth/index';
import changePassValidationSchema from 'apps/ppd/validations/changePasswordValidation';
import { DynamicFormFields, FieldConfig } from 'apps/buyer/components/common';
import RightSidebarModal from './RightSidebarModal';

const ForgotPassword = (props: any) => {
  const [isLoading, setIsLoading] = useState(false);

  const [changePassword] = useMutation(CHANGE_PASSWORD, {
    errorPolicy: 'all',
  });

  const formFields: FieldConfig[] = useMemo(
    () => [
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
        name: 'confirm_password',
        label: 'Confirm New Password',
        type: 'password',
        showLabel: false,
        isRequired: true,
        showPasswordToggle: true,
        fullWidth: true,
      },
    ],
    []
  );

  const handleChangePassword = async (values: any) => {
    try {
      setIsLoading(true);
      const { data } = await changePassword({
        variables: {
          input: {
            newPassword: values.newPassword,
            email: props?.email,
            oldPassword: values.oldPassword,
          },
        },
      });

      if (data?.changePassword?.success) {
        toast.success(data.changePassword.message);
        props.onClose();
      } else {
        toast.error(
          data?.changePassword?.message || 'Unable to update password'
        );
      }
    } catch (error: any) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <RightSidebarModal
      open
      onClose={props.onClose}
      title="Change Password"
      width={446}
    >
      <Formik
        initialValues={{
          oldPassword: '',
          newPassword: '',
          confirm_password: '',
        }}
        enableReinitialize
        validationSchema={changePassValidationSchema}
        onSubmit={handleChangePassword}
      >
        {({ handleSubmit }) => (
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
                data-dismiss="modal"
              >
                {!isLoading ? (
                  'Update Password'
                ) : (
                  <>
                    <span
                      className="spinner-border spinner-border-sm loader-btn"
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
