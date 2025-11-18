// third party
import { Field, Formik } from 'formik';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// custom
import { CustomInput } from '../customFields/customComponents';
import PrimaryButton from '../buttons/PrimaryButton';
import validationSchema from '../../validations/loginValidation';
import RightSidebarModal from './RightSidebarModal';

// props
interface requestProps {
  handleSuccess: (data: any) => void;
  handleClose: () => void;
  payxloading: boolean;
}

const PayXLoginModal: React.FC<requestProps> = ({
  handleSuccess,
  handleClose,
  payxloading,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const initialValues = {
    email: '',
    password: '',
  };

  return (
    <RightSidebarModal
      open
      onClose={handleClose}
      title="PayX Login"
      description="Sign in with your PayX credentials to link your account."
    >
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={validationSchema}
        onSubmit={(values) => {
          handleSuccess(values);
        }}
      >
        {({ handleSubmit }) => (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <Field
              component={CustomInput}
              label="Email"
              name="email"
              className="form-control"
              type="text"
              showLabel
            />

            <div className="position-relative">
              <Field
                component={CustomInput}
                label="Password"
                name="password"
                className="form-control pe-5"
                type={showPassword ? 'text' : 'password'}
                showLabel
              />
              <button
                type="button"
                className="btn position-absolute end-0 top-50 translate-middle-y me-2 p-0 border-0 bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff size={18} className="text-secondary" />
                ) : (
                  <Eye size={18} className="text-secondary" />
                )}
              </button>
            </div>

            <div className="pt-1">
              <PrimaryButton btnText="Login" isLoading={payxloading} />
            </div>
          </form>
        )}
      </Formik>
    </RightSidebarModal>
  );
};

export default PayXLoginModal;
