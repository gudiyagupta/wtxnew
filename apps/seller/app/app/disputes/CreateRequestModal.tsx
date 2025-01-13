'use client';
// third party
import { useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import useZendeskHook from 'apps/seller/hooks/useZendeskHook';
import { ButtonSpinner } from 'apps/seller/components';
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';

// props
interface requestProps {
  handleClose: () => void;
}

const CreateRequestModal: React.FC<requestProps> = ({ handleClose }) => {
  // get user name from local storage
  const UserName = localStorage.getItem('userName');

  // zendesk hook
  const { createTicket } = useZendeskHook();

  // states
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // initial values for form
  const initialValues = {
    email: '',
    subject: '',
    description: '',
  };

  // function to handle submit request
  const handleSubmitRequest = (values: any, resetForm: any) => {
    setIsLoading(true);
    // api call - create ticket
    createTicket(
      // request inputs
      {
        subject: values?.subject,
        comment: {
          body: values?.description,
        },
        requester: {
          name: UserName ?? '',
          email: values?.email,
        },
      },
      // handle success
      () => {
        resetForm();
        handleClose();
        toast.success('Ticket request created successfully.');
        setIsLoading(false);
      },
      // handle fail
      (error: any) => {
        setIsLoading(false);
        toast.error(`Failed to create ticket request : ${error?.message}`);
      }
    );
  };

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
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
                  handleClose();
                }}
              />
            </div>

            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={createRequestValidationSchema}
              onSubmit={(values, { resetForm }) => {
                handleSubmitRequest(values, resetForm);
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
                    <div className="row mt-3 ">
                      <div className="col-4">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Email <span className="text-danger">*</span>
                          </span>
                        </label>
                      </div>
                      <div className="col-8">
                        <input
                          type="text"
                          className="form-control"
                          onChange={handleChange}
                          name="email"
                          id="email"
                          value={values.email}
                        />
                        {errors.email && touched.email && (
                          <p className="text-danger">{errors?.email}</p>
                        )}
                      </div>
                    </div>

                    {/* subject */}
                    <div className="row mt-3 ">
                      <div className="col-4">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Subject <span className="text-danger">*</span>
                          </span>
                        </label>
                      </div>
                      <div className="col-8">
                        <input
                          type="text"
                          className="form-control"
                          onChange={handleChange}
                          name="subject"
                          id="subject"
                          value={values.subject}
                        />
                        {errors.subject && touched.subject && (
                          <p className="text-danger">{errors?.subject}</p>
                        )}
                      </div>
                    </div>

                    {/* description */}
                    <div className="row mt-3 ">
                      <div className="col-4">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Description <span className="text-danger">*</span>
                          </span>
                        </label>
                      </div>
                      <div className="col-8">
                        <textarea
                          className="form-control h130px"
                          onChange={handleChange}
                          name="description"
                          id="description"
                          value={values.description}
                        />
                        {errors.description && touched.description && (
                          <p className="text-danger">{errors?.description}</p>
                        )}
                      </div>
                    </div>

                    {/* submit request button */}
                    <div className="d-flex justify-content-center align-items-center">
                      <button
                        type="submit"
                        className="btn-custom mt-6 w-30 "
                        data-dismiss="modal"
                        disabled={isLoading}
                      >
                        {!isLoading ? 'Submit' : <ButtonSpinner />}
                      </button>
                    </div>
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

export default CreateRequestModal;
