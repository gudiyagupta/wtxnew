'use client';
// third party
import { Formik } from 'formik';
import { Eye, EyeOff } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';
// custom
import validationSchema from '../../validations/loginValidation';
import RightSidebarModal from './RightSidebarModal';
import styles from './PayXLoginModal.module.css';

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
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // initial values for form
  const initialValues = {
    email: initialEmail,
    password: '',
  };

  return (
    <RightSidebarModal
      open
      onClose={handleClose}
      title="PayX Login"
      width={446}
    >
      <Formik
        initialValues={initialValues}
        enableReinitialize={true}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          handleSuccess(values);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleSubmit,
          handleBlur,
        }) => (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.fieldGroup}>
              <div className={styles.field}>
                <input
                  type="text"
                  name="email"
                  placeholder="Enter Email ID"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={(event) => {
                    setFocusedField(null);
                    handleBlur(event);
                  }}
                  onFocus={() => setFocusedField('email')}
                  className={clsx(styles.input, {
                    [styles.inputFocused]: focusedField === 'email',
                  })}
                />
                {touched.email && errors.email && (
                  <p className="text-danger small mb-0 mt-1">{errors.email}</p>
                )}
              </div>

              <div className={styles.field} style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter Password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={(event) => {
                    setFocusedField(null);
                    handleBlur(event);
                  }}
                  onFocus={() => setFocusedField('password')}
                  className={clsx(styles.input, {
                    [styles.inputFocused]: focusedField === 'password',
                  })}
                  style={{ paddingRight: '48px' }}
                />
                <button
                  type="button"
                  className={clsx(styles.passwordToggle, 'position-absolute')}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
                {touched.password && errors.password && (
                  <p className="text-danger small mb-0 mt-1">
                    {errors.password}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={payxloading}
            >
              {payxloading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Loading...
                </>
              ) : (
                'Log In'
              )}
            </button>
          </form>
        )}
      </Formik>
    </RightSidebarModal>
  );
};

export default PayXLoginModal;

