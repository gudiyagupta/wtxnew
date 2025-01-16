'use client';
// third-party
import { useState } from 'react';
import { Formik, Form, Field } from 'formik';
// custom
import CloseIcon from '../../assets/Close.png';
import ButtonSpinner from '../spinner/ButtonSpinner';
import { replyModalvalidationSchema } from 'apps/seller/validations/replyModalValidation';

interface ReplyModalProps {
  onClose: () => void;
  onSubmit: (replyContent: string) => void;
}

const ReplyModal = (props: ReplyModalProps) => {
  // state
  const [loading, setLoading] = useState(false);

  // initial value for form
  const initialValues = {
    replyContent: '',
  };

  // Form submit handler
  const handleSubmit = async (values: { replyContent: string }) => {
    try {
      setLoading(true);
      props.onSubmit(values.replyContent);
    } catch (err) {
      console.error('Error submitting reply:', err);
    } finally {
      setLoading(false);
    }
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
            <div className="position-absolute top-0 end-0 p-2">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header border-0 d-flex justify-content-center">
              <h5 className="modal-header border-0">Reply</h5>
            </div>
            <div className="modal-body px-4">
              <Formik
                initialValues={initialValues}
                validationSchema={replyModalvalidationSchema}
                onSubmit={(values) => handleSubmit(values)}
              >
                {({ values, errors, touched }) => (
                  <Form>
                    <div className="mb-3">
                      <label
                        className="form-label-custom"
                        htmlFor="replyContent"
                      >
                        Description<span className="text-danger">*</span>
                      </label>
                      <Field
                        as="textarea"
                        name="replyContent"
                        className="form-control"
                        id="textarea-input"
                        rows={5}
                      />
                      {errors.replyContent && touched.replyContent && (
                        <p className="text-danger">{errors?.replyContent}</p>
                      )}
                    </div>
                    <div className="w-100">
                      <button
                        type="submit"
                        className="btn-custom mb-8 mt-6 w-100"
                        disabled={loading || !values.replyContent}
                      >
                        {!loading ? 'Submit' : <ButtonSpinner />}
                      </button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReplyModal;
