/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
// third party
import { useMutation, useQuery } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Select, { components, MenuListProps, StylesConfig } from 'react-select';
import { FiUploadCloud } from 'react-icons/fi';
// custom
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/buyer/validations/createRequestValidation';
import ButtonSpinner from 'apps/buyer/components/loader/ButtonSpinner';
import styles from './CreateRequestModal.module.css';
// api
import { CREATE_TICKET_API, GENERATE_UPLOAD } from 'apps/buyer/graphql/mutation/disputes';
import { GET_TRANSACTIONS, LIST_ORDERS } from 'apps/buyer/graphql/queries/disputes';
import cloudUploadIcon from '../../../assets/cloudUploadIcon.png';

interface requestProps {
  userEmail: string;
  initialOrderId?: string;
  initialOrderName?: string;
  handleSuccess: (ticket: any) => void;
  handleClose: () => void;
}

interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

type OptionType = {
  label: string;
  value: string;
};

const selectStyles: StylesConfig<OptionType, false> = {
  control: (provided, state) => ({
    ...provided,
    minHeight: 56,
    borderRadius: 12,
    borderColor: state.isFocused ? '#0f324f' : '#d8d8d8',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(15, 50, 79, 0.12)' : 'none',
    backgroundColor: '#ffffff',
    padding: '2px 4px',
    ':hover': {
      borderColor: state.isFocused ? '#0f324f' : '#b8b8b8',
    },
  }),
  valueContainer: (provided) => ({
    ...provided,
    padding: '0 12px',
  }),
  placeholder: (provided) => ({
    ...provided,
    color: '#6f6f6f',
    fontSize: 16,
    fontWeight: 500,
  }),
  singleValue: (provided) => ({
    ...provided,
    color: '#2b2b2b',
    fontSize: 16,
    fontWeight: 600,
  }),
  input: (provided) => ({
    ...provided,
    color: '#2b2b2b',
  }),
  indicatorSeparator: () => ({
    display: 'none',
  }),
  dropdownIndicator: (provided, state) => ({
    ...provided,
    color: '#8a8a8a',
    paddingRight: 12,
    transition: 'transform 0.2s ease',
    transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
  }),
  menu: (provided) => ({
    ...provided,
    borderRadius: 12,
    padding: 4,
    boxShadow: '0px 18px 40px rgba(15, 50, 79, 0.12)',
    zIndex: 10,
  }),
  option: (provided, state) => ({
    ...provided,
    borderRadius: 8,
    color: '#2b2b2b',
    backgroundColor: state.isSelected ? '#e7eef5' : state.isFocused ? '#f4f7fb' : '#fff',
    fontWeight: 500,
    padding: 12,
  }),
  // menu is portalled to <body>, so it has to clear the modal above it
  menuPortal: (provided) => ({
    ...provided,
    zIndex: 60000002,
  }),
};

// transactions are loaded a page at a time as the dropdown is scrolled
const TRANSACTIONS_PAGE_SIZE = 20;

// start the next page a little before the exact bottom
const SCROLL_END_THRESHOLD_PX = 48;

const TransactionMenuList = (props: MenuListProps<OptionType, false>) => (
  <components.MenuList
    {...props}
    innerProps={{
      ...props.innerProps,
      onScroll: (event: React.UIEvent<HTMLDivElement>) => {
        const el = event.currentTarget;
        const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        if (distanceToBottom <= SCROLL_END_THRESHOLD_PX) {
          props.selectProps.onMenuScrollToBottom?.(event as any);
        }
      },
    }}
  />
);

const CreateRequestModal: React.FC<requestProps> = ({ userEmail, initialOrderId, initialOrderName, handleSuccess, handleClose }) => {
  const UserName = typeof window !== 'undefined' ? localStorage.getItem('userName') : '';

  const [orders, setOrders] = useState([]);
  const [loadingMoreTransactions, setLoadingMoreTransactions] = useState(false);
  const [successDialogTicket, setSuccessDialogTicket] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  const [createTicketAction, { loading: createTicketLoading }] = useMutation(CREATE_TICKET_API);
  const { data: orderData } = useQuery(LIST_ORDERS);
  const {
    data: transactionData,
    fetchMore: fetchMoreTransactions,
  } = useQuery(GET_TRANSACTIONS, {
    variables: { skip: 0, limit: TRANSACTIONS_PAGE_SIZE },
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  });
  const [generateUpload] = useMutation(GENERATE_UPLOAD);

  const initialValues = {
    email: userEmail,
    issueType: initialOrderId ? 'Order related' : '',
    referenceId: initialOrderId || '',
    description: '',
    attachments: [],
    uploads: [],
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (orderData?.listOrders?.data) {
      setOrders(orderData.listOrders.data);
    }
  }, [orderData]);

  const transactions: any[] = transactionData?.getTransactions?.items ?? [];
  const hasMoreTransactions = Boolean(
    transactionData?.getTransactions?.pagination?.hasMore
  );

  // scroll fires repeatedly during one gesture, so the in-flight flag and the next
  // offset live in refs - state and the derived list both still read as stale on
  // the following event
  const loadingMoreRef = useRef(false);
  const skipRef = useRef(0);

  const loadMoreTransactions = async () => {
    // hasMore is only ever true once the first page has been reported, which
    // fetchMore requires - it reads the last result to merge onto
    if (loadingMoreRef.current || !hasMoreTransactions) return;
    loadingMoreRef.current = true;
    setLoadingMoreTransactions(true);
    const skip = skipRef.current || transactions.length;
    try {
      await fetchMoreTransactions({
        variables: { skip, limit: TRANSACTIONS_PAGE_SIZE },
        updateQuery: (prev: any, { fetchMoreResult }: any) => {
          const next = fetchMoreResult?.getTransactions;
          const prevItems = prev?.getTransactions?.items ?? [];
          const nextItems = next?.items ?? [];

          // an empty page ends the list even if the API still reports hasMore
          if (nextItems.length === 0) {
            return {
              ...prev,
              getTransactions: {
                ...prev.getTransactions,
                pagination: { ...prev.getTransactions?.pagination, hasMore: false },
              },
            };
          }

          // advance by what the API returned, not by the merged length, so a
          // duplicate row never shifts the offset
          skipRef.current = skip + nextItems.length;

          const seen = new Set(prevItems.map((t: any) => t?.id));
          return {
            ...prev,
            getTransactions: {
              ...next,
              items: [
                ...prevItems,
                ...nextItems.filter((t: any) => !seen.has(t?.id)),
              ],
            },
          };
        },
      });
    } catch (err) {
      // a failed page leaves the list as it is - the next scroll retries
    } finally {
      loadingMoreRef.current = false;
      setLoadingMoreTransactions(false);
    }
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

        // show success dialog when coming from order details dispute flow
        if (initialOrderId) {
          setSuccessDialogTicket(newTicket);
        } else {
          handleClose();
          toast.success(data?.createTicket?.message);
        }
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
    label: `(PO: ${t?.orderId || 'N/A'}, Type: ${t?.paymentBy || 'N/A'})`,
    value: t?.id,
  }));


  const selectMenuPortalTarget = typeof document !== 'undefined' ? document.body : null;
  if (!mounted) return null;

  // success dialog shown after ticket is created from the order dispute flow
  if (successDialogTicket) {
    return createPortal(
      <div className={styles.backdrop} role="dialog" aria-modal="true">
        <div className={styles.modal} style={{ maxWidth: '480px' }}>
          {/* Header */}
          <div style={{ padding: '20px 24px 14px', borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ fontSize: '18px' }}>⚖️</span>
            </div>
            <h5 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827', fontFamily: 'DM Sans, sans-serif' }}>
              Order Marked as Disputed
            </h5>
          </div>

          {/* Body */}
          <div style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: '14px', color: '#111827', marginBottom: '10px', lineHeight: 1.6 }}>
              Your dispute has been submitted successfully.
            </p>
            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '10px', lineHeight: 1.6 }}>
              This order has been marked as Disputed and all connected parties have been notified.
            </p>
            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '0', lineHeight: 1.6 }}>
              WTX will review the dispute and provide updates through the Dispute Management section.
            </p>
          </div>

          {/* Footer */}
          <div style={{ padding: '14px 24px 20px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                setSuccessDialogTicket(null);
                handleClose();
              }}
              style={{
                padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: 'pointer', border: '1px solid #D1D5DB',
                background: '#FFFFFF', color: '#374151', fontFamily: 'DM Sans, sans-serif',
              }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setSuccessDialogTicket(null);
                handleClose();
                window.location.href = successDialogTicket?.id
                  ? `/app/disputes/${successDialogTicket.id}`
                  : '/app/disputes';
              }}
              style={{
                padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: 'pointer', border: '1px solid #D97706',
                background: '#FFFBEB', color: '#92400E', fontFamily: 'DM Sans, sans-serif',
              }}
            >
              View Dispute
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.modal}>
        <button type="button" className={styles.closeButton} onClick={handleClose} aria-label="Close modal">
          <img src={CloseIcon.src} alt="close" />
        </button>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={createRequestValidationSchema}
          onSubmit={(values, { resetForm }) => handleSubmitRequest(values, resetForm)}
        >
          {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => {
            return(
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.header}>
                <h5 className={styles.title}>Create New Support Ticket</h5>
              </div>

              {/* scrollable region between the pinned title and submit button */}
              <div className={styles.modalBody}>
              <div className={styles.fieldGroup}>
                <input
                  id="email"
                  type="text"
                  name="email"
                  className={styles.input}
                  value={values.email}
                  placeholder="Email"
                  aria-label="Email"
                  disabled
                />
              </div>

              <div className={styles.fieldGroup}>
                <select
                      id="issueType"
                      className={`${styles.input} ${styles.select}`}
                      name="issueType"
                      value={values.issueType ?? ""}
                      onChange={handleChange}
                      aria-label="Issue Type"
                      required
                      disabled={!!initialOrderId}
                    >
                      <option value="" disabled hidden>
                        Select Issue Type
                      </option>

                      {issueTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                </select>

                {touched.issueType && errors.issueType && (
                  <div className={styles.error}>{errors.issueType}</div>
                )}
              </div>

              {values.issueType === 'Order related' && (
                <div className={styles.fieldGroup}>
                  {initialOrderId ? (
                    <div
                      className={styles.input}
                      style={{ background: '#f6f6f6', color: '#7a7a7a', cursor: 'not-allowed' }}
                      aria-label="Associated Order"
                    >
                      {initialOrderName
                        || orderOptions.find((opt) => opt.value === initialOrderId)?.label
                        || initialOrderId}
                    </div>
                  ) : (
                    orderOptions.length > 0 && (
                      <>
                        <select
                          name="referenceId"
                          value={values.referenceId || ''}
                          onChange={(e) => setFieldValue('referenceId', e.target.value)}
                          className={`${styles.input} ${styles.select}`}
                        >
                          <option value="" disabled hidden>
                            Associated Order
                          </option>

                          {orderOptions?.length > 0 ? (
                            orderOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))
                          ) : (
                            <option disabled>No orders found</option>
                          )}
                        </select>
                        {touched.referenceId && errors.referenceId && (
                          <div className={styles.error}>{errors.referenceId}</div>
                        )}
                      </>
                    )
                  )}
                </div>
              )}

              {values.issueType === 'Payment related' && (
                <div className={styles.fieldGroup}>
                  <Select<OptionType>
                    inputId="transaction-select"
                    instanceId="transaction-select"
                    name="referenceId"
                    options={transactionOptions}
                    value={
                      transactionOptions.find((opt) => opt.value === values.referenceId) ?? null
                    }
                    onChange={(option) => setFieldValue('referenceId', option?.value ?? '')}
                    onMenuScrollToBottom={loadMoreTransactions}
                    components={{ MenuList: TransactionMenuList }}
                    isLoading={loadingMoreTransactions}
                    placeholder="Select Transaction"
                    noOptionsMessage={() => 'No transactions found'}
                    loadingMessage={() => 'Loading transactions...'}
                    styles={selectStyles}
                    menuPortalTarget={selectMenuPortalTarget}
                    menuPosition="fixed"
                    aria-label="Select Transaction"
                  />

                  {touched.referenceId && errors.referenceId && (
                    <div className={styles.error}>{errors.referenceId}</div>
                  )}
                </div>
              )}

              <div className={styles.fieldGroup}>
                <textarea
                  id="description"
                  name="description"
                  className={`${styles.input} ${styles.textarea}`}
                  placeholder="Issue Description"
                  value={values.description}
                  aria-label="Issue Description"
                  onChange={handleChange}
                />
                {touched.description && errors.description && (
                  <div className={styles.error}>{errors.description}</div>
                )}
              </div>

              <div className={styles.fieldGroup}>
                <p className={`${styles.helperText} ${styles.attachLabel}`}>
                  Attach Supporting File (Optional)
                </p>
                <p className={styles.uploadNote}>
                  (Allowed formats: .jpg, .png, .pdf, .doc, .docx). Max size: 10 MB per file, maximum 5 files.
                </p>
                <div className={styles.attachSection}>
                  <input
                    id="supporting-files"
                    type="file"
                    className={styles.hiddenFileInput}
                    onChange={(e) => handleUploadDocx(e, values, setFieldValue)}
                    accept=".jpg,.png,.pdf,.doc,.docx"
                    multiple
                  />
                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",backgroundColor:"#E6E6E8",width:"100%",height:"78px"}}>
                         <label htmlFor="supporting-files" className={styles.uploadButton}>
                    <img src={cloudUploadIcon.src} alt="cloudUpload Icon" width={20} height={16} />
                    <span>Add Document</span>
                  </label>
                  </div>
               
                  {values.attachments.length > 0 && (
                    <ul className={styles.attachList}>
                      {values.attachments.map((file: any, index: number) => (
                        <li key={file.id} className={styles.attachmentItem}>
                          <span className={styles.attachmentName} title={file.name}>
                            {file.name}
                          </span>
                          <button
                            type="button"
                            className={styles.removeBtn}
                            onClick={() => {
                              const filtered = values.attachments.filter((_: any, i: number) => i !== index);
                              const updatedUploads = values.uploads.filter((_: any, i: number) => i !== index);
                              setFieldValue('attachments', filtered);
                              setFieldValue('uploads', updatedUploads);
                            }}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              </div>

              <div className={styles.submitRow}>
                <button type="submit" className={styles.submitButton} disabled={createTicketLoading}>
                  {!createTicketLoading ? 'Submit' : <ButtonSpinner />}
                </button>
              </div>
            </form>
          )}}
        </Formik>
      </div>
    </div>,
    document.body
  );
};

export default CreateRequestModal;



