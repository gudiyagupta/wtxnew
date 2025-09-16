'use client';
// third party
import { useMutation, useQuery } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import Select from 'react-select';
// custom
import { ButtonSpinner } from 'apps/seller/components';
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';
// api
import { CREATE_TICKET_API, GENERATE_UPLOAD } from 'apps/seller/graphql/mutation/disputes';
import { GET_TRANSACTIONS, LIST_ORDERS } from 'apps/seller/graphql/queries/disputes';

interface requestProps {
  userEmail: string;
  handleSuccess: (ticket: any) => void;
  handleClose: () => void;
}

interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

const CreateRequestModal: React.FC<requestProps> = ({ userEmail, handleSuccess, handleClose }) => {
  const UserName = typeof window !== 'undefined' ? localStorage.getItem('userName') : '';
  const UserId = typeof window !== 'undefined' ? localStorage.getItem('userId') : '';


  const [orders, setOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [createTicketAction, { loading: createTicketLoading }] = useMutation(CREATE_TICKET_API);
  const { data: orderData } = useQuery(LIST_ORDERS);
  const { data: transactionData } = useQuery(GET_TRANSACTIONS, {
    variables: {
      sellerId : UserId
    },
    skip : !UserId
  });
  const [generateUpload] = useMutation(GENERATE_UPLOAD);

  const initialValues = {
    email: userEmail,
    issueType: '',
    referenceId: '',
    description: '',
    attachments: [],
    uploads: [],
  };

  useEffect(() => {
    if (orderData?.listOrders?.data) {
      setOrders(orderData.listOrders.data);
    }
    if (transactionData?.getPaymentDetailsBySellerId?.data) {
      setTransactions(transactionData.getPaymentDetailsBySellerId?.data);
    }
  }, [orderData, transactionData]);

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

  const handleSubmitRequest = async (values: any, resetForm: any) => {
    try {
      const input: any = {
        subject: values.issueType,
        comment: values.description,
        requester: {
          name: UserName ?? '',
          email: values.email,
        },
        orderId: values.issueType === 'Order related' ? values.referenceId : null,
        transactionId: values.issueType === 'Payment related' ? values.referenceId : null,
        uploads: values.uploads,
      };

      const { data } = await createTicketAction({ variables: { input } });

      if (data?.createTicket?.success) {
        const apiTicket = data?.createTicket?.data;
        const newTicket = {
          id: apiTicket?.id ?? `temp-${Date.now()}`,
          subject: input?.subject ?? 'Generic',
          description: values?.description ?? '',
          status: apiTicket?.status ?? 'open',
          created_at: apiTicket?.created_at ?? new Date().toISOString(),
        };
        resetForm();
        handleSuccess(newTicket);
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

  const orderOptions = orders.map((o: any) => ({
    label: `${o?.id} - [${o?.poType === 'Transx' ? o?.productName || 'N/A' : o?.item?.name || 'N/A'}]`,
    value: o?.id,
  }));


  const transactionOptions = transactions.map((t: any) => ({
    label: `${t?.id} (PO: ${t?.orderNumber || 'N/A'}, Type: ${t?.paymentBy || 'N/A'})`,
    value: t?.id,
  }));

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

                <div className="modal-body modal-scroll">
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
                    {touched.issueType && errors.issueType && (
                      <div className="text-danger mt-1">{errors.issueType}</div>
                    )}
                  </div>

                  {values.issueType === 'Order related' && (
                    <div className="form-group py-2">
                      <label>
                        Associated Order <span className="text-danger">*</span>
                      </label>
                      <Select
                        options={orderOptions}
                        value={orderOptions.find((o) => o.value === values.referenceId) || null}
                        onChange={(selected) => setFieldValue('referenceId', selected?.value)}
                        placeholder="Select Order"
                        isClearable
                      />
                      {touched.referenceId && errors.referenceId && (
                        <div className="text-danger mt-1">{errors.referenceId}</div>
                      )}
                    </div>
                  )}

                  {values.issueType === 'Payment related' && (
                    <div className="form-group py-2">
                      <label>
                        Associated Transaction <span className="text-danger">*</span>
                      </label>
                      <Select
                        options={transactionOptions}
                        value={transactionOptions.find((t) => t.value === values.referenceId) || null}
                        onChange={(selected) => setFieldValue('referenceId', selected?.value)}
                        placeholder="Select Transaction"
                        isClearable
                      />
                      {touched.referenceId && errors.referenceId && (
                        <div className="text-danger mt-1">{errors.referenceId}</div>
                      )}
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
                    {touched.description && errors.description && (
                      <div className="text-danger mt-1">{errors.description}</div>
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
                            const updatedUploads = values.uploads.filter((_: any, i: number) => i !== index);
                            setFieldValue('attachments', filtered);
                            setFieldValue('uploads', updatedUploads);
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
                      disabled = {createTicketLoading}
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





