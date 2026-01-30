'use client';
// third party
import { Formik } from 'formik';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import clsx from 'clsx';
// custom
import validationSchema from '../../validations/loginValidation';
import RightSidebarModal from './RightSidebarModal';
// api
import { PAYX_LOGIN, VERIFYLINKPAYX } from 'apps/seller/graphql/mutation/payx';
import Cookies from 'js-cookie';
import { useState } from 'react';
import styles from './PayXLoginModal.module.css';

// props
interface Props {
  handleSuccessPayXLogin?: any;
  handleClose?: any;
  handleSuccessLinkPayx?: any;
  isPayxLinked?: boolean;
  initialEmail?: string;
}

const PayXLoginModal: React.FC<Props> = ({
  handleSuccessPayXLogin,
  handleClose,
  handleSuccessLinkPayx,
  isPayxLinked = false,
  initialEmail = '',
}) => {
  // api - payx login
  const [payxloginAction] = useMutation(PAYX_LOGIN, {
    context: { clientName: 'payx' },
  });
  // api - verify & link payx
  const [verifyLinkPayxAction] = useMutation(VERIFYLINKPAYX);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // initial values for form
  const initialValues = {
    email: initialEmail,
    password: '',
  };

  // function to handle verify & link payx account
  const handleLinkPayxAccount = async (values: any) => {
    try {
      const { data } = await verifyLinkPayxAction({
        variables: {
          input: {
            email: values?.email ?? '',
            refreshAccessToken: values?.refreshToken ?? '',
            refreshTokenExpiresIn: values?.refreshTokenExpiresIn ?? '',
            token: values?.token ?? '',
            tokenExpiredIn: values?.tokenExpiredIn ?? '',
          },
        },
      });
      // handle success
      if (data?.verifyAndLinkPayxAccount?.success) {
             toast.success(data?.verifyAndLinkPayxAccount?.message);
        handleSuccessLinkPayx();
      } else {
        toast.error(data?.verifyAndLinkPayxAccount?.message);
      }
    } catch (error: any) {
      toast.error(error?.message);
    }
  };

  // function to handle login
  const handlePayxLogin = async (values: any, resetForm: any) => {
    const userID = Cookies.get('userId') || '';
    const jwtToken = Cookies.get('accessToken') || '';
    try {
      // api call - login
      const { data } = await payxloginAction({
        variables: {
          input: {
            email: values?.email,
            password: values?.password,
            grantType: 'PASSWORD',
            platformType: 'wtx',
            wtxJwtToken: jwtToken,
            wtxUserId: userID,
          },
        },
      });
      // handle success
      if (data?.signIn?.status === 'success') {
        resetForm();
        handleSuccessPayXLogin();
        handleLinkPayxAccount({
          ...data?.signIn,
          email: values?.email,
        });
      } else {
        toast.error(data?.signIn?.message);
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <RightSidebarModal
      open
      onClose={() => handleClose?.()}
      title="PayX Login"
      width={567}
    >
      <Formik
        initialValues={initialValues}
        enableReinitialize={true}
        validationSchema={validationSchema}
        onSubmit={(values, { resetForm }) => {
          handlePayxLogin(values, resetForm);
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

            <button type="submit" className={styles.submitButton}>
              {isPayxLinked ? 'Update PayX' : 'Log In'}
            </button>
          </form>
        )}
      </Formik>
    </RightSidebarModal>
  );
};

export default PayXLoginModal;
