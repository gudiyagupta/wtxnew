// third party
import { Field, Formik } from "formik";
// custom
import { CustomInput } from "../customFields/customComponents";
import PrimaryButton from "../buttons/PrimaryButton";
import ModalHeader from "./ModalHeader";
import validationSchema from '../../validations/loginValidation';

// props
interface requestProps {
    handleSuccess: (data:any) => void;
    handleClose: () => void;
    payxloading:boolean
}

const PayXLoginModal: React.FC<requestProps> = ({ handleSuccess, handleClose,payxloading }) => {

    // initial values for form
    const initialValues = {
        email: '',
        password: '',
    };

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
                                // handleSubmitRequest(values, resetForm);
                                handleSuccess(values)
                            }}
                        >
                            {({ values, errors, touched, handleChange, handleSubmit }) => (
                                <form onSubmit={handleSubmit}>

                                    <div className="modal-body pt-1">
                                        {/* Email */}
                                        <Field
                                            component={CustomInput}
                                            label='Email'
                                            name='email'
                                            className='form-control'
                                            type='text'
                                            showLabel
                                        />

                                        {/* password */}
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
                                            isLoading={payxloading}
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
