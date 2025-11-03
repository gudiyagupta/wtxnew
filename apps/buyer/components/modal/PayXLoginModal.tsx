// third party
import { Field, Formik } from 'formik';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// custom
import { CustomInput } from '../customFields/customComponents';
import PrimaryButton from '../buttons/PrimaryButton';
import ModalHeader from './ModalHeader';
import validationSchema from '../../validations/loginValidation';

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
    <div>
      <div
        className="modal show d-block"
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <ModalHeader title="PayX Login" handleClose={handleClose} />

            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={validationSchema}
              onSubmit={(values, { resetForm }) => {
                handleSuccess(values);
              }}
            >
              {({ handleSubmit }) => (
                <form onSubmit={handleSubmit}>
                  <div className="modal-body pt-1">
                    {/* Email */}
                    <Field
                      component={CustomInput}
                      label="Email"
                      name="email"
                      className="form-control"
                      type="text"
                      showLabel
                    />

                    {/* Password */}
                    <div className="position-relative">
                      <Field
                        component={CustomInput}
                        label="Password"
                        name="password"
                        className="form-control mb-3 pe-5"
                        type={showPassword ? 'text' : 'password'}
                        showLabel
                      />
                      <button
                        type="button"
                        className="btn position-absolute end-0  translate-middle-y me-2 p-0 border-0 bg-transparent"
                        style={{top:"40%"}}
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

                    {/* PayX Login button */}
                    <PrimaryButton btnText="Login" isLoading={payxloading} />
                  </div>
                </form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayXLoginModal;
