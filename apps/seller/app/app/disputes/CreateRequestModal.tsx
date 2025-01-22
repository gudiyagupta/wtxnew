'use client';
// third party
import { useMutation } from '@apollo/client';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import { PrimaryButton } from 'apps/seller/components';
import { CustomInput, CustomTextArea } from 'apps/seller/components/customFields/customComponents';
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';
// api
import { CREATE_TICKET_API } from 'apps/seller/graphql/mutation/disputes';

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
                email: userEmail ?? '',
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
                      isLoading={createTicketLoading} />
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
