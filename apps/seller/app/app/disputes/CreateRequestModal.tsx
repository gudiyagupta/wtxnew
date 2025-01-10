'use client';
// third party
import { Formik } from 'formik';
// custom
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';

// props
interface requestProps {
  handleClose: () => void;
}

const CreateRequestModal: React.FC<requestProps> = ({ handleClose }) => {
  // initial values for form
  const initialValues = {
    email: '',
    subject: '',
    description: '',
  };

  // function to handle submit request
  const handleSubmitRequest = (values: any) => {
    console.log('values', values);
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
              onSubmit={(values) => {
                handleSubmitRequest(values);
              }}
            >
              {({ values, errors, touched, handleChange, handleSubmit }) => (
                <form onSubmit={handleSubmit}>
                  {/* modal title */}
                  <div className="modal-header p-0 justify-content-center border-0">
                    <h5 className="" id="exampleModalLongTitle ">
                      Create New Request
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
                      >
                        Submit Request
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
