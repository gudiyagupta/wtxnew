// 'use client';
// // third-party
// import { Formik, Form, Field } from 'formik';
// // custom
// import CloseIcon from '../../assets/Close.png';
// import ButtonSpinner from '../loader/ButtonSpinner';
// import { replyModalvalidationSchema } from 'apps/buyer/validations/replyModalValidation';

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
// import { toast } from 'react-toastify';
// custom
import CloseIcon from '../../assets/Close.png';
import ButtonSpinner from '../loader/ButtonSpinner';
import { replyModalvalidationSchema } from 'apps/buyer/validations/replyModalValidation';
import toast from 'react-hot-toast';
// css
// import './replyModal.css';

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
    values: any,
    setFieldValue: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) return toast.error('File is empty.');
      if (file.size > 10485760) return toast.error('The file is too large.');
      if (values.attachments.length >= 5) return toast.error('Only 5 attachments allowed.');
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) return toast.error('File type not supported.');

      const toastId = toast.loading('Uploading...');
      try {
        const ext = file.name.split('.').pop();
        const key = `WTX-${Math.random().toString(36).substring(2, 10)}.${ext}`;

        const result = await Storage.put(key, file, {
          contentType: file.type,
          level: 'public',
        });

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newFile: Attachment = {
          id: result.key,
          name: file.name,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        const updatedFiles = [...values.attachments, newFile];
        setFieldValue('attachments', updatedFiles);
        toast.success('Uploaded');
      } catch (err) {
        toast.error('Upload failed');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  const renderMedia = (item: Attachment) => {
    return (
      <div className="attachment-item" key={item.id}>
        {item.type === 'image' ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img src={item.url} className="training-attachment" alt={item.name} />
          </a>
        ) : item.name.endsWith('.pdf') ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img
              src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
              className="training-attachment"
              alt={item.name}
            />
            <p>{item.name}</p>
          </a>
        ) : item.name.endsWith('.doc') || item.name.endsWith('.docx') ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3997/3997559.png"
              className="training-attachment"
              alt={item.name}
            />
            <p>{item.name}</p>
          </a>
        ) : null}
      </div>
    );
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
            <div className="modal-header border-0 d-flex justify-content-center">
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

                    {/* <div className="mb-3">
                      <label className="form-label-custom">Attach Supporting File (Optional)</label>
                      <input
                        type="file"
                        id="file-upload"
                        accept=".jpg,.png,.pdf,.doc,.docx"
                        onChange={(e) => handleUploadDocx(e, values, setFieldValue)}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="file-upload" className="btn btn-sm btn-outline-primary">
                        Upload File
                      </label>

                      <div className="d-flex gap-3 flex-wrap mt-3">
                        {values.attachments.map((file) => renderMedia(file))}
                      </div>
                    </div> */}

                    <div className="form-group mt-3">
                      <label>Attach Supporting File (Optional)</label>
                      <input
                        type="file"
                        className="form-control"
                        onChange={(e) => {
                          if (e.target.files?.length) {
                            const files = Array.from(e.target.files);
                            const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
                            const filtered = files.filter(file =>
                              file.size <= 10485760 && allowedTypes.includes(file.type)
                            );

                            if (filtered.length < files.length) {
                              toast.error('Some files exceeded size or format limits.');
                            }

                            setFieldValue(
                              'attachments',
                              [...values.attachments, ...filtered].slice(0, 5)
                            );
                          }
                        }}
                        accept=".jpg,.png,.pdf,.doc,.docx"
                        multiple
                      />

                      {/* PREVIEW UPLOADED FILES */}
                      <div className="mt-2">
                        {values.attachments.map((file: any, index: number) => (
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

