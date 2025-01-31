'use client';
// third party
import { Field, Formik } from "formik";
// custom
import { CustomInput, CustomTextArea, PrimaryButton } from "apps/buyer/components";
import CloseIcon from '../../../../../assets/Close.png';

interface PayerProps {

}

const PayerModal: React.FC<PayerProps> = () => {

    // initial values for form
    const initialValues = {
        mail: '',
        subject: '',
        description: '',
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
                        {/* close button */}
                        <div className="d-flex justify-content-end m-2">
                            <img
                                src={CloseIcon.src}
                                alt="close"
                                className="cursor-pointer"
                                onClick={() => {
                                    // handleClose();
                                }}
                            />
                        </div>

                        {/* form */}
                        <Formik
                            initialValues={initialValues}
                            enableReinitialize
                            //   validationSchema={createRequestValidationSchema}
                            onSubmit={(values, { resetForm }) => {
                                // handleSubmitRequest(values, resetForm);
                            }}
                        >
                            {({ values, errors, touched, handleChange, handleSubmit }) => (
                                <form onSubmit={handleSubmit}>
                                    {/* modal title */}
                                    <div className="modal-header p-0 justify-content-center border-0">
                                        <h5 className="" id="exampleModalLongTitle ">
                                            Create New Support Ticket
                                        </h5>
                                    </div>

                                    <div className="modal-body">
                                        {/* Email */}
                                        <Field
                                            component={CustomInput}
                                            label='Email'
                                            name='email'
                                            className='form-control'
                                            type='text'
                                            showLabel
                                            disabled
                                        />

                                        {/* subject */}
                                        <Field
                                            component={CustomInput}
                                            label='Subject'
                                            name='subject'
                                            className='form-control'
                                            type='text'
                                            showLabel
                                        />

                                        {/* description */}
                                        <Field
                                            component={CustomTextArea}
                                            label='Description'
                                            name='description'
                                            className='form-control h130px'
                                            showLabel
                                        />

                                        {/* submit request button */}
                                        <PrimaryButton
                                            btnText='Submit'
                                            isLoading={false}
                                        />
                                    </div>
                                </form>
                            )}
                        </Formik>
                    </div></div></div>
        </div></>)
}

export default PayerModal