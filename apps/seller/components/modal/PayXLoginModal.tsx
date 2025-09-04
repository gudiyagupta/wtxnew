'use client'
// third party
import { Field, Formik } from "formik";
import { useMutation } from "@apollo/client";
import toast from "react-hot-toast";
// custom
import { CustomInput } from "../customFields/customComponents";
import PrimaryButton from "../buttons/PrimaryButton";
import validationSchema from '../../validations/loginValidation';
import ModalHeader from "./ModalHeader";
// api
import { PAYX_LOGIN, VERIFYLINKPAYX } from "apps/seller/graphql/mutation/payx";
import Cookies from "js-cookie";

// props
interface Props {
    handleSuccessPayXLogin: () => void;
    handleClose: () => void;
    handleSuccessLinkPayx: () => void;
}

const PayXLoginModal: React.FC<Props> = ({ handleSuccessPayXLogin, handleClose, handleSuccessLinkPayx }) => {
    // api - payx login
    const [payxloginAction] = useMutation(PAYX_LOGIN, {
        context: { clientName: 'payx' }, 
    });
    // api - verify & link payx
    const [verifyLinkPayxAction] = useMutation(VERIFYLINKPAYX)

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
                        tokenExpiredIn: values?.tokenExpiredIn ?? ''
                    }
                }
            })
            // handle success
            if (data?.verifyAndLinkPayxAccount?.success) {
                handleSuccessLinkPayx()
            } else {
                toast.error(data?.verifyAndLinkPayxAccount?.message);

            }
        } catch (error: any) {
            toast.error(error?.message);
        }
    }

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
                toast.success(data?.signIn?.message)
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

    return (<>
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
                        <ModalHeader
                            title="PayX Login"
                            handleClose={handleClose}
                        />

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
                                            label='Email'
                                            name='email'
                                            className='form-control mb-3'
                                            type='text'
                                            showLabel
                                        />

                                        {/* subject */}
                                        <Field
                                            component={CustomInput}
                                            label='Password'
                                            name='password'
                                            className='form-control'
                                            type='password'
                                            showLabel
                                        />

                                        {/* PayX Login button */}
                                        <PrimaryButton
                                            btnText='Login'
                                            isLoading={false}
                                        />
                                    </div>
                                </form>
                            )}
                        </Formik>
                    </div>
                </div>
            </div>
        </div>
    </>)
}

export default PayXLoginModal;

