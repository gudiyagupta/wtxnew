// 'use client';
// // third party
// import { useMutation } from '@apollo/client';
// import { Formik } from 'formik';
// import toast from 'react-hot-toast';
// // custom
// import CloseIcon from '../../../assets/Close.png';
// import createRequestValidationSchema from 'apps/buyer/validations/createRequestValidation';
// import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';
// // api
// import { CREATE_TICKET_API } from 'apps/buyer/graphql/mutation/disputes';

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
//                 email: userEmail,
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
//                     <div className="row mt-3 ">
//                       <div className="col-4">
//                         <label className="form-label-custom" htmlFor="name">
//                           <span className="form-label-custom">
//                             Email <span className="text-danger">*</span>
//                           </span>
//                         </label>
//                       </div>
//                       <div className="col-8">
//                         <input
//                           type="text"
//                           className="form-control"
//                           onChange={handleChange}
//                           name="email"
//                           id="email"
//                           value={values.email as string}
//                           disabled
//                         />
//                         {errors.email && touched.email && (
//                           <p className="text-danger">{errors?.email}</p>
//                         )}
//                       </div>
//                     </div>

//                     {/* subject */}
//                     <div className="row mt-3 ">
//                       <div className="col-4">
//                         <label className="form-label-custom" htmlFor="name">
//                           <span className="form-label-custom">
//                             Subject <span className="text-danger">*</span>
//                           </span>
//                         </label>
//                       </div>
//                       <div className="col-8">
//                         <input
//                           type="text"
//                           className="form-control"
//                           onChange={handleChange}
//                           name="subject"
//                           id="subject"
//                           value={values.subject}
//                         />
//                         {errors.subject && touched.subject && (
//                           <p className="text-danger">{errors?.subject}</p>
//                         )}
//                       </div>
//                     </div>

//                     {/* description */}
//                     <div className="row mt-3 ">
//                       <div className="col-4">
//                         <label className="form-label-custom" htmlFor="name">
//                           <span className="form-label-custom">
//                             Description <span className="text-danger">*</span>
//                           </span>
//                         </label>
//                       </div>
//                       <div className="col-8">
//                         <textarea
//                           className="form-control h130px"
//                           onChange={handleChange}
//                           name="description"
//                           id="description"
//                           value={values.description}
//                         />
//                         {errors.description && touched.description && (
//                           <p className="text-danger">{errors?.description}</p>
//                         )}
//                       </div>
//                     </div>

//                     {/* submit request button */}
//                     <div className="d-flex justify-content-center align-items-center">
//                       <button
//                         type="submit"
//                         className="btn-custom mt-6 w-30 "
//                         data-dismiss="modal"
//                         disabled={createTicketLoading}
//                       >
//                         {!createTicketLoading ? 'Submit' : <ButtonSpinner />}
//                       </button>
//                     </div>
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

// custom
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/buyer/validations/createRequestValidation';
import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';

// api
import { CREATE_TICKET_API } from 'apps/buyer/graphql/mutation/disputes';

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
    attachments: [] as File[],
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
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="text"
                      name="email"
                      className="form-control"
                      value={values.email}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label>Issue Type *</label>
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
                    <div className="form-group">
                      <label>Associated Order *</label>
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
                    <div className="form-group">
                      <label>Associated Transaction *</label>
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

                  <div className="form-group">
                    <label>Issue Description *</label>
                    <textarea
                      name="description"
                      className="form-control"
                      placeholder="Describe the issue in detail..."
                      value={values.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Attach Supporting File (Optional)</label>
                    <input
                      type="file"
                      className="form-control"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          const files = Array.from(e.target.files);
                          const filtered = files.filter(file => file.size <= 10485760);
                          setFieldValue('attachments', [...values.attachments, ...filtered].slice(0, 5));
                        }
                      }}
                      accept=".jpg,.png,.pdf,.doc,.docx"
                      multiple
                    />
                    <div className="mt-2">
                      {values.attachments.map((file: any, index: number) => (
                        <div key={index} className="d-flex align-items-center justify-content-between">
                          <span>{file.name}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              const filtered = values.attachments.filter((_: any, i: number) => i !== index);
                              setFieldValue('attachments', filtered);
                            }}
                          >Remove</button>
                        </div>
                      ))}
                    </div>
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

