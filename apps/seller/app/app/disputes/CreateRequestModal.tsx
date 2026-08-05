'use client';
// third party
import { useMutation, useQuery } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import Select, { components, MenuListProps, StylesConfig } from 'react-select';
// custom
import { ButtonSpinner } from 'apps/seller/components';
import CloseIcon from '../../../assets/Close.png';
import createRequestValidationSchema from 'apps/seller/validations/createRequestValidation';
import styles from './CreateRequestModal.module.css';
import cloudUploadIcon from '../../../../buyer/assets/cloudUploadIcon.png';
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
  // menu is portalled to <body>, so it needs to clear the modal backdrop (1200)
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

const CreateRequestModal: React.FC<requestProps> = ({ userEmail, handleSuccess, handleClose }) => {
  const UserName = typeof window !== 'undefined' ? localStorage.getItem('userName') : '';
  const UserId = typeof window !== 'undefined' ? Cookies.get('userId') : '';


  const [orders, setOrders] = useState([]);
  const [loadingMoreTransactions, setLoadingMoreTransactions] = useState(false);

  const [createTicketAction, { loading: createTicketLoading }] = useMutation(CREATE_TICKET_API);
  const { data: orderData } = useQuery(LIST_ORDERS);
  const {
    data: transactionData,
    fetchMore: fetchMoreTransactions,
  } = useQuery(GET_TRANSACTIONS, {
    variables: {
      sellerId : UserId,
      limit: TRANSACTIONS_PAGE_SIZE
    },
    skip : !UserId,
    // the pages are merged onto this query by updateQuery below rather than into
    // the shared cache, where each page would leave an entry nothing reads and
    // replacing the merged list would trip the cache-data-loss warning
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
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
  }, [orderData]);

  const transactions: any[] = transactionData?.getPaymentDetailsBySellerId?.data ?? [];
  const pagination = transactionData?.getPaymentDetailsBySellerId?.pagination;
  const hasMoreTransactions = Boolean(pagination?.hasMore);

  // scroll fires repeatedly during one gesture, so the in-flight flag and the next
  // page live in refs - state and the derived list both still read as stale on the
  // following event
  const loadingMoreRef = useRef(false);
  const nextPageRef = useRef<number | null>(null);

  const loadMoreTransactions = async () => {
    // page is echoed back in pagination, so the next page is derived from it
    // rather than assuming a 0- or 1-based index
    const nextPage =
      nextPageRef.current ??
      (typeof pagination?.page === 'number' ? pagination.page + 1 : null);

    // hasMore is only ever true once the first page has been reported, which
    // fetchMore requires - it reads the last result to merge onto
    if (loadingMoreRef.current || !hasMoreTransactions || !UserId || nextPage === null) {
      return;
    }
    loadingMoreRef.current = true;
    setLoadingMoreTransactions(true);
    try {
      await fetchMoreTransactions({
        variables: {
          sellerId: UserId,
          page: nextPage,
          limit: TRANSACTIONS_PAGE_SIZE,
        },
        updateQuery: (prev: any, { fetchMoreResult }: any) => {
          const next = fetchMoreResult?.getPaymentDetailsBySellerId;
          const prevItems = prev?.getPaymentDetailsBySellerId?.data ?? [];
          const nextItems = next?.data ?? [];

          // an empty page ends the list even if the API still reports hasMore
          if (nextItems.length === 0) {
            return {
              ...prev,
              getPaymentDetailsBySellerId: {
                ...prev.getPaymentDetailsBySellerId,
                pagination: {
                  ...prev.getPaymentDetailsBySellerId?.pagination,
                  hasMore: false,
                },
              },
            };
          }

          nextPageRef.current = (next?.pagination?.page ?? nextPage) + 1;

          const seen = new Set(prevItems.map((t: any) => t?.id));
          return {
            ...prev,
            getPaymentDetailsBySellerId: {
              ...next,
              data: [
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
    label: `(PO: ${t?.orderNumber || 'N/A'}, Type: ${t?.paymentBy || 'N/A'})`,
    value: t?.id,
  }));

  const selectMenuPortalTarget = typeof document !== 'undefined' ? document.body : null;

  return (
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
            {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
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
                    value={values.issueType ?? ''}
                    onChange={handleChange}
                    aria-label="Issue Type"
                    required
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
                    {orderOptions.length > 0 && (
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
                    <label htmlFor="supporting-files" className={styles.uploadButton}>
                      <img src={cloudUploadIcon.src} alt="cloudUpload Icon" width={20} height={16} />
                      <span>Add Document</span>
                    </label>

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
            )}
          </Formik>
      </div>
    </div>
  );
};

export default CreateRequestModal;





