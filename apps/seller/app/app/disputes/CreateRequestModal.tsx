// 'use client';
// // third party
// import { useMutation } from '@apollo/client';
// import { Field, Formik } from 'formik';
// import toast from 'react-hot-toast';
// // custom
// import { CustomInput, CustomTextArea, PrimaryButton } from 'apps/seller/components';
// import CloseIcon from '../../../assets/Close.png';
// import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';
// // api
// import { CREATE_TICKET_API } from 'apps/seller/graphql/mutation/disputes';

// // props
// interface requestProps {
//   userEmail: string;
//   handleSuccess: () => void;
//   handleClose: () => void;
// }

// const CreateRequestModal: React.FC<requestProps> = ({ userEmail, handleSuccess, handleClose }) => {
//   // get user name from local storage
//   const UserName = localStorage.getItem('userName');

//   // initial values for form
//   const initialValues = {
//     email: userEmail,
//     subject: '',
//     description: '',
//   };

//   // api - create ticket
//   const [createTicketAction, { loading: createTicketLoading }] = useMutation(CREATE_TICKET_API)

//   // function to handle submit request
//   const handleSubmitRequest = async (values: any, resetForm: any) => {
//     try {
//       // api call - create ticket
//       const { data } = await createTicketAction(
//         {
//           variables: {
//             input: {
//               subject: values?.subject,
//               comment: values?.description,
//               requester: {
//                 name: UserName ?? '',
//                 email: userEmail ?? '',
//               },
//             }
//           }
//         })

//       // handle response
//       if (data?.createTicket?.success) {
//         resetForm();
//         handleSuccess();
//         handleClose();
//         toast.success(data?.createTicket?.message);
//       } else {
//         toast.error(data?.createTicket?.message);
//       }
//     } catch (err: any) {
//       console.log('err', err?.message)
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
//             {/* close button */}
//             <div className="d-flex justify-content-end m-2">
//               <img
//                 src={CloseIcon.src}
//                 alt="close"
//                 className="cursor-pointer"
//                 onClick={() => {
//                   handleClose();
//                 }}
//               />
//             </div>

//             <Formik
//               initialValues={initialValues}
//               enableReinitialize
//               validationSchema={createRequestValidationSchema}
//               onSubmit={(values, { resetForm }) => {
//                 handleSubmitRequest(values, resetForm);
//               }}
//             >
//               {({ values, errors, touched, handleChange, handleSubmit }) => (
//                 <form onSubmit={handleSubmit}>
//                   {/* modal title */}
//                   <div className="modal-header p-0 justify-content-center border-0">
//                     <h5 className="" id="exampleModalLongTitle ">
//                       Create New Support Ticket
//                     </h5>
//                   </div>

//                   <div className="modal-body">
//                     {/* Email */}
//                     <Field
//                       component={CustomInput}
//                       label='Email'
//                       name='email'
//                       className='form-control'
//                       type='text'
//                       showLabel
//                       disabled
//                     />

//                     {/* subject */}
//                     <Field
//                       component={CustomInput}
//                       label='Subject'
//                       name='subject'
//                       className='form-control'
//                       type='text'
//                       showLabel
//                     />

//                     {/* description */}
//                     <Field
//                       component={CustomTextArea}
//                       label='Description'
//                       name='description'
//                       className='form-control h130px'
//                       showLabel
//                     />

//                     {/* submit request button */}
//                     <PrimaryButton
//                       btnText='Submit'
//                       isLoading={createTicketLoading} />
//                   </div>
//                 </form>
//               )}
//             </Formik>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CreateRequestModal;

'use client';
// third party
import { useMutation } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { Storage } from 'aws-amplify';
// custom
import { ButtonSpinner } from 'apps/seller/components';
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';
// api
import { CREATE_TICKET_API } from 'apps/seller/graphql/mutation/disputes';

// utils - fetch orders & transactions (fake placeholders)
const getOrders = async () => [{ id: 'PO123', name: 'Apples' }];
const getTransactions = async () => [
  { id: 'TX456', poId: 'PO789', type: 'RFQ' },
];

interface requestProps {
  userEmail: string;
  handleSuccess: () => void;
  handleClose: () => void;
}

interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

const CreateRequestModal: React.FC<requestProps> = ({ userEmail, handleSuccess, handleClose }) => {
  const UserName = localStorage.getItem('userName');

  const [orders, setOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    getOrders().then(setOrders);
    getTransactions().then(setTransactions);
  }, []);

  const [createTicketAction, { loading: createTicketLoading }] = useMutation(CREATE_TICKET_API);

  const initialValues = {
    email: userEmail,
    issueType: '',
    referenceId: '',
    description: '',
    attachments: []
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

  const handleSubmitRequest = async (values: any, resetForm: any) => {
    try {
      const input: any = {
        subject: values.issueType,
        comment: values.description,
        requester: {
          name: UserName ?? '',
          email: values.email,
        },
        referenceId: values.referenceId || '',
        attachments: values.attachments || [],
      };

      const { data } = await createTicketAction({ variables: { input } });

      if (data?.createTicket?.success) {
        resetForm();
        handleSuccess();
        handleClose();
        toast.success(data?.createTicket?.message);
      } else {
        toast.error(data?.createTicket?.message);
      }
    } catch (err: any) {
      console.log('err', err?.message);
    }
  };

  const issueTypes = ['Order related', 'Payment related', 'Generic'];

  return (
    <div className="modal show d-block" role="dialog" id="exampleModalCenter">
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content position-relative">
          <div className="d-flex justify-content-end m-2">
            <img src={CloseIcon.src} alt="close" className="cursor-pointer" onClick={handleClose} />
          </div>

          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={createRequestValidationSchema}
            onSubmit={(values, { resetForm }) => handleSubmitRequest(values, resetForm)}
          >
            {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
              <form onSubmit={handleSubmit}>
                <div className="modal-header p-0 justify-content-center border-0">
                  <h5>Create New Support Ticket</h5>
                </div>

                <div className="modal-body">
                  <div className="form-group py-2">
                    <label>Email<span className="text-danger">*</span></label>
                    <input
                      type="text"
                      name="email"
                      className="form-control"
                      value={values.email}
                      disabled
                    />
                  </div>

                  <div className="form-group py-2">
                    <label>Issue Type<span className="text-danger">*</span></label>
                    <select
                      className="form-control"
                      name="issueType"
                      value={values.issueType}
                      onChange={handleChange}
                    >
                      <option value="">Select Issue Type</option>
                      {issueTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  {values.issueType === 'Order related' && (
                    <div className="form-group py-2">
                      <label>Associated Order<span className="text-danger">*</span></label>
                      <select
                        className="form-control"
                        name="referenceId"
                        value={values.referenceId}
                        onChange={handleChange}
                      >
                        <option value="">Select Order</option>
                        {orders.map((o: any) => (
                          <option key={o.id} value={o.id}>{o.id} - [{o.name}]</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {values.issueType === 'Payment related' && (
                    <div className="form-group py-2">
                      <label>Associated Transaction<span className="text-danger">*</span></label>
                      <select
                        className="form-control"
                        name="referenceId"
                        value={values.referenceId}
                        onChange={handleChange}
                      >
                        <option value="">Select Transaction</option>
                        {transactions.map((t: any) => (
                          <option key={t.id} value={t.id}>{t.id} (PO: {t.poId}, Type: {t.type})</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="form-group py-2">
                    <label>Issue Description<span className="text-danger">*</span></label>
                    <textarea
                      name="description"
                      className="form-control"
                      placeholder="Describe the issue in detail..."
                      value={values.description}
                      onChange={handleChange}
                    />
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

                  <div className="d-flex justify-content-center align-items-center">
                    <button
                      type="submit"
                      className="btn-custom mt-4 px-4"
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
  );
};

export default CreateRequestModal;

