// third party
import { Formik } from 'formik';
import { useMemo } from 'react';

// custom
import { DynamicFormFields, FieldConfig } from '@wtx/shared/ui';
import PrimaryButton from '../buttons/PrimaryButton';
import validationSchema from '../../validations/loginValidation';
import RightSidebarModal from './RightSidebarModal';

// props
interface requestProps {
  handleSuccess: (data: any) => void;
  handleClose: () => void;
  payxloading: boolean;
  initialEmail?: string;
}

const PayXLoginModal: React.FC<requestProps> = ({
  handleSuccess,
  handleClose,
  payxloading,
  initialEmail = '',
}) => {
  const initialValues = {
    email: initialEmail,
    password: '',
  };

  // Define form fields configuration
  const formFields: FieldConfig[] = useMemo(() => [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      showLabel: false,
      isRequired: true,
      fullWidth: true,
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      showLabel: false,
      isRequired: true,
      showPasswordToggle: true,
      fullWidth: true,
    },
  ], []);

  return (
    <RightSidebarModal
      open
      onClose={handleClose}
      title="PayX Login"
      description="Sign in with your PayX credentials to link your account."
    >
      <Formik
        initialValues={initialValues}
        enableReinitialize={true}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          handleSuccess(values);
        }}
      >
        {({ handleSubmit }) => (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-6">
            <DynamicFormFields
              fields={formFields}
              fieldSpacing="gap-6"
              layout="vertical"
            />

            <div className="pt-1">
              <PrimaryButton btnText="Log In" isLoading={payxloading} widthClassName="w-100"/>
            </div>
          </form>
        )}
      </Formik>
    </RightSidebarModal>
  );
};

export default PayXLoginModal;
