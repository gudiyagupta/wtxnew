'use client';
// third-party
import { Formik, Form, Field } from 'formik';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
// custom
import CloseIcon from '../../assets/Close.png';
import ButtonSpinner from '../spinner/ButtonSpinner';
import { replyModalvalidationSchema } from 'apps/seller/validations/replyModalValidation';
// api
import { GENERATE_UPLOAD } from 'apps/seller/graphql/mutation/disputes';
interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

interface ReplyModalProps {
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (replyContent: string, uploads: string[]) => void;
}

const ReplyModal: React.FC<ReplyModalProps> = ({ isLoading = false, onClose, onSubmit }) => {
  const [generateUpload] = useMutation(GENERATE_UPLOAD);

  const initialValues = {
    replyContent: '',
    attachments: [] as Attachment[],
    uploads: [] as string[],   
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: { attachments: Attachment[]; uploads: string[] },
    setFieldValue: (field: string, value: any) => void
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const MAX_FILES = 5;

    const files = Array.from(e.target.files || []);

    for (const file of files) {
      const errors: string[] = [];

      if (file.size === 0) errors.push('File is empty.');
      if (file.size > MAX_FILE_SIZE) errors.push('File exceeds 10MB size limit.');
      if (!allowedTypes.includes(file.type)) errors.push('Unsupported file type.');
      if (values.attachments.length >= MAX_FILES) errors.push(`You can only upload ${MAX_FILES} files.`);

      if (errors.length > 0) {
        toast.error(errors.join(' '));
        continue;
      }

      const toastId = toast.loading('Validating upload...');

      try {
        const { data } = await generateUpload({
          variables: { doc: [file] },
        });

        const url = data?.generateUpload?.data?.[0];
        if (!url) throw new Error('Upload failed');

        const newAttachment: Attachment = {
          id: url,
          name: file.name,
          type: file.type.split('/')[0],
          url: url,
        };

        const updatedAttachments = [...values.attachments, newAttachment];
        const updatedUploads = [...(values.uploads || []), url];

        setFieldValue('attachments', updatedAttachments);
        setFieldValue('uploads', updatedUploads);

        toast.success('Uploaded');
      } catch (err) {
        toast.error('Upload failed! Check console.');
        console.error(err);
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      onSubmit(values.replyContent, values?.uploads);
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
                        <p className="text-danger p-0 m-0">(Allowed formats: .jpg, .png, .pdf, .doc, .docx).Max size: 10 MB per file, maximum 5 files.</p>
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

