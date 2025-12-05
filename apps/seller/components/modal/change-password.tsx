import { useMutation } from '@apollo/client';
import React, { useMemo, useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

// Static imports
import { SELLER_CHANGE_PASSWORD } from '../../graphql/mutation/product';
import changePasswordValidationSchema from 'apps/seller/validations/changePasswordValidation';
import { DynamicFormFields, FieldConfig } from 'apps/buyer/components/common';
import RightSidebarModal from './RightSidebarModal';

const ForgotPassword = (props: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [changePassword] = useMutation(SELLER_CHANGE_PASSWORD);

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
        name: 'confirmPassword',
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
      setIsLoading(false);
    } catch (err: any) {
      toast.error(err.message);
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
          confirmPassword: '',
        }}
        enableReinitialize
        onSubmit={(values) => {
          handleRaiseRequest(values);
        }}
        validationSchema={changePasswordValidationSchema}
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
