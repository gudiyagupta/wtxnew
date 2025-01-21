'use client';
// third party
import { useMutation } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/buyer/validations/createRequestValidation';
import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';
// api
import { CREATE_TICKET_API } from 'apps/buyer/graphql/mutation/disputes';

// props
interface requestProps {
  userEmail: string;
  handleSuccess: () => void;
  handleClose: () => void;
}

const CreateRequestModal: React.FC<requestProps> = ({ userEmail, handleSuccess, handleClose }) => {
  // get user name from local storage
  const UserName = localStorage.getItem('userName');

  // initial values for form
  const initialValues = {
    email: userEmail,
    subject: '',
    description: '',
  };

  // api - create ticket
  const [createTicketAction, { loading: createTicketLoading }] = useMutation(CREATE_TICKET_API)

  // function to handle submit request
  const handleSubmitRequest = async (values: any, resetForm: any) => {
    try {
      // api call - create ticket
      const { data } = await createTicketAction(
        {
          variables: {
            input: {
              subject: values?.subject,
              comment: values?.description,
              requester: {
                name: UserName ?? '',
                email: userEmail,
              },
            }
          }
        })

      // handle response
      if (data?.createTicket?.success) {
        resetForm();
        handleSuccess();
        handleClose();
        toast.success(data?.createTicket?.message);
      } else {
        toast.error(data?.createTicket?.message);
      }
    } catch (err: any) {
      console.log('err', err?.message)
    }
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
                          value={values.email as string}
                          disabled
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
                        disabled={createTicketLoading}
                      >
                        {!createTicketLoading ? 'Submit' : <ButtonSpinner />}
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
