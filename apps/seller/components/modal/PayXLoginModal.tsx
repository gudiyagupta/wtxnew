'use client';
// third party
import { Field, Formik } from 'formik';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
// custom
import { CustomInput } from '../customFields/customComponents';
import PrimaryButton from '../buttons/PrimaryButton';
import validationSchema from '../../validations/loginValidation';
import ModalHeader from './ModalHeader';
// api
import { PAYX_LOGIN, VERIFYLINKPAYX } from "apps/seller/graphql/mutation/payx";
import Cookies from "js-cookie";
import { useState } from 'react';

// props
interface Props {
  handleSuccessPayXLogin?:any;
  handleClose?: any
  handleSuccessLinkPayx?: any;
}

const PayXLoginModal: React.FC<Props> = ({
  handleSuccessPayXLogin,
  handleClose,
  handleSuccessLinkPayx,
}) => {
  // api - payx login
  const [payxloginAction] = useMutation(PAYX_LOGIN, {
    context: { clientName: 'payx' },
  });
  // api - verify & link payx
  const [verifyLinkPayxAction] = useMutation(VERIFYLINKPAYX);
    const [showPassword, setShowPassword] = useState(false);

  // initial values for form
  const initialValues = {
    email: '',
    password: '',
  };

  // function to handle verify & link payx account
  const handleLinkPayxAccount = async (values: any) => {
    try {
      const { data } = await verifyLinkPayxAction({
        variables: {
          input: {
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
                        wtxUserId: userID
                    }
                },
            });
            // handle success 
            if (data?.signIn?.status === 'success') {
                // toast.success(data?.signIn?.message)
                resetForm()
                handleSuccessPayXLogin()
                handleLinkPayxAccount(data?.signIn)
            } else {
                toast.error(data?.signIn?.message);
            }
        } catch (err: any) {
            toast.error(err.message);
        }
    }

  return (
    <>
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
                  handlePayxLogin(values, resetForm);
                }}
              >
                {({ values, errors, touched, handleChange, handleSubmit }) => (
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      {/* Email */}
                      <Field
                        component={CustomInput}
                        label="Email"
                        name="email"
                        className="form-control mb-3"
                        type="text"
                        showLabel
                      />

                      {/* subject */}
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
                      <PrimaryButton btnText="Login" isLoading={false} />
                    </div>
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PayXLoginModal;
