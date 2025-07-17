// 'use client';
// // third-party
// import { Formik, Form, Field } from 'formik';
// // custom
// import CloseIcon from '../../assets/Close.png';
// import ButtonSpinner from '../spinner/ButtonSpinner';
// import { replyModalvalidationSchema } from 'apps/seller/validations/replyModalValidation';

// interface ReplyModalProps {
//   isLoading: boolean;
//   onClose: () => void;
//   onSubmit: (replyContent: string) => void;
// }

// const ReplyModal: React.FC<ReplyModalProps> = ({ isLoading = false, onClose, onSubmit }) => {

//   // initial value for form
//   const initialValues = {
//     replyContent: '',
//   };

//   // Form submit handler
//   const handleSubmit = async (values: { replyContent: string }) => {
//     try {
//       onSubmit(values.replyContent);
//     } catch (err) {
//       console.error('Error submitting reply:', err);
//     }
//   };

//   return (
//     <div>
//       <div
//         className="modal show d-block"
//         id="exampleModalCenter"
//         role="dialog"
//         aria-labelledby="exampleModalCenterTitle"
//         aria-hidden="true"
//       >
//         <div className="modal-dialog modal-dialog-centered" role="document">
//           <div className="modal-content position-relative">
//             <div className="position-absolute top-0 end-0 p-2">
//               <img
//                 src={CloseIcon.src}
//                 alt="close"
//                 className="cursor-pointer"
//                 onClick={onClose}
//               />
//             </div>
//             <div className="modal-header border-0 d-flex justify-content-center">
//               <h5 className="modal-header border-0">Reply</h5>
//             </div>
//             <div className="modal-body px-4">
//               <Formik
//                 initialValues={initialValues}
//                 validationSchema={replyModalvalidationSchema}
//                 onSubmit={(values) => handleSubmit(values)}
//               >
//                 {({ values, errors, touched }) => (
//                   <Form>
//                     <div className="mb-3">
//                       <label
//                         className="form-label-custom"
//                         htmlFor="replyContent"
//                       >
//                         Description<span className="text-danger">*</span>
//                       </label>
//                       <Field
//                         as="textarea"
//                         name="replyContent"
//                         className="form-control"
//                         id="textarea-input"
//                         rows={5}
//                       />
//                       {errors.replyContent && touched.replyContent && (
//                         <p className="text-danger">{errors?.replyContent}</p>
//                       )}
//                     </div>
//                     <div className="w-100">
//                       <button
//                         type="submit"
//                         className="btn-custom mb-8 mt-6 w-100"
//                         disabled={isLoading || !values.replyContent}
//                       >
//                         {!isLoading ? 'Submit' : <ButtonSpinner />}
//                       </button>
//                     </div>
//                   </Form>
//                 )}
//               </Formik>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ReplyModal;


'use client';
// third-party
import { Formik, Form, Field } from 'formik';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
// custom
import CloseIcon from '../../assets/Close.png';
import ButtonSpinner from '../spinner/ButtonSpinner';
import { replyModalvalidationSchema } from 'apps/seller/validations/replyModalValidation';

interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

interface ReplyModalProps {
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (replyContent: string, attachments: Attachment[]) => void;
}

const ReplyModal: React.FC<ReplyModalProps> = ({ isLoading = false, onClose, onSubmit }) => {
  const initialValues = {
    replyContent: '',
    attachments: [] as Attachment[],
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: { attachments: Attachment[] },
    setFieldValue: (field: string, value: any) => void
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const MAX_FILE_SIZE = 10485760; // 10 MB
    const MAX_FILES = 5;

    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const file = files[0];
    const errors: string[] = [];

    // === VALIDATION BLOCK ===
    if (file.size === 0) {
      errors.push(`File is empty.`);
    }

    if (!allowedTypes.includes(file.type)) {
      errors.push(`File has unsupported file type.`);
    }

    if (file.size > MAX_FILE_SIZE) {
      errors.push(`File exceeds 10MB size limit.`);
    }

    if (values.attachments.length >= MAX_FILES) {
      errors.push(`You can only upload up to ${MAX_FILES} attachments.`);
    }

    if (errors.length > 0) {
      toast.error(errors.join(' ')); // Show all messages in a single toast
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      const key = `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.').pop()}`;
      const result: any = await Storage.put(key, file, { contentType: file.type });

      const url = await Storage.get(result.key, { level: 'public' });
      const ImageUrl = url.split('?')[0];

      const newFile: Attachment = {
        id: result.key,
        name: file.name,
        type: file.type.split('/')[0],
        url: ImageUrl,
      };

      const updatedFiles = [...values.attachments, newFile];

      setFieldValue('attachments', updatedFiles);
      toast.success('Uploaded');
    } catch (error) {
      toast.error('Failed to upload! Try again.');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      onSubmit(values.replyContent, values.attachments);
    } catch (err) {
      console.error('Error submitting reply:', err);
    }
  };

  return (
    <div>
      <div className="modal show d-block" id="exampleModalCenter" role="dialog">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="position-absolute top-0 end-0 p-2">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>
            <div className="modal-header border-0 d-flex justify-content-center p-0">
              <h5 className="modal-header border-0">Reply</h5>
            </div>
            <div className="modal-body px-4">
              <Formik
                initialValues={initialValues}
                validationSchema={replyModalvalidationSchema}
                onSubmit={handleSubmit}
              >
                {({ values, errors, touched, setFieldValue }) => (
                  <Form>
                    <div className="mb-3">
                      <label htmlFor="replyContent" className="form-label-custom">
                        Description <span className="text-danger">*</span>
                      </label>
                      <Field
                        as="textarea"
                        name="replyContent"
                        className="form-control"
                        rows={5}
                      />
                      {errors.replyContent && touched.replyContent && (
                        <p className="text-danger">{errors.replyContent}</p>
                      )}
                    </div>
                    
                    <label className="form-label-custom">
                        Attach Supporting File (Optional)
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      onChange={(e) => handleUploadDocx(e, values, setFieldValue)}
                      accept=".jpg,.png,.pdf,.doc,.docx"
                      multiple
                    />

                    <div className="mt-2">
                      {values.attachments.map((file: Attachment, index: number) => (
                        <div
                          key={index}
                          className="d-flex align-items-center justify-content-between border rounded px-2 py-1 mt-1"
                        >
                          <span className="text-truncate" style={{ maxWidth: '75%' }}>
                            {file.name}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              const filtered = values.attachments.filter((_: any, i: number) => i !== index);
                              setFieldValue('attachments', filtered);
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="w-100">
                      <button
                        type="submit"
                        className="btn-custom mb-8 mt-6 w-100"
                        disabled={isLoading || !values.replyContent}
                      >
                        {!isLoading ? 'Submit' : <ButtonSpinner />}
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
