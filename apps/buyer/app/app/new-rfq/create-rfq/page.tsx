'use client';

import { useMutation, useQuery } from '@apollo/client';
import { Formik, FormikProps } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import ReactDatePicker from 'react-datepicker';

// Static imports
import ToolTip from '../../../../components/tooltip/variant';
import { GET_PROFILE_INFO, RAISE_OPEN_RFQ } from '../../../../graphql/queries';
import SucessModal from '../../../../components/modal/success-modal';
import datepickerImage from '../../../../assets/datepicker.png';

// css
import 'react-datepicker/dist/react-datepicker.css';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import { getKycStatus } from 'apps/buyer/utils/functions';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQSELLER_RAISEDRFQ } from 'apps/buyer/constants/mix_panel_constant';
import { PROHIBITED_CHARS_REGEX } from 'apps/buyer/constants/regex';
import Cookies from 'js-cookie';
import axios from "axios";
import { PUBLIC_AI_TOP_MATCH } from 'apps/buyer/constants/env';
import styles from './raise-open-rfq.module.css';
import { ArrowLeft } from 'lucide-react';

type IntegrityTrackerOption = 'Yes' | 'No';

interface DeliveryAddress {
  id: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  contactName?: string;
  contactPhone?: string;
}

interface RaiseOpenRfqFormValues {
  detailRequirements: string;
  integrityTracker: IntegrityTrackerOption;
  productName: string;
  quantity: string;
  attachments: any[];
  unit: string;
  expiryDate: Date | null | string;
  preferredLocations: string[];
  deliveryAddresses: DeliveryAddress[];
  selectedDeliveryAddressId: string | null;
  expectedDeliveryDate: Date | null | string;
}

type NewDeliveryAddress = Omit<DeliveryAddress, 'id'>;

const EMPTY_DELIVERY_ADDRESS: NewDeliveryAddress = {
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  contactName: '',
  contactPhone: '',
};

const sanitizeAddress = (
  address: DeliveryAddress
): Record<string, string | undefined> => {
  const { id, ...rest } = address;
  return Object.fromEntries(
    Object.entries(rest).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );
};

const ViewRaisedDetails = () => {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
    const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [openTracker, setOpenTracker] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [createOpenRFQ] = useMutation(RAISE_OPEN_RFQ);
  const [loading, setLoading] = useState(false);
  const [productName, setProductName] = useState('');
  const [error, setError] = useState('');
  const [preferredLocationInput, setPreferredLocationInput] = useState('');
  const [deliveryAddresses, setDeliveryAddresses] = useState<DeliveryAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] =
    useState<NewDeliveryAddress>(EMPTY_DELIVERY_ADDRESS);
  const [addressErrors, setAddressErrors] = useState<
    Partial<Record<keyof NewDeliveryAddress, string>>
  >({});
  const formRef = useRef<FormikProps<RaiseOpenRfqFormValues>>(null);

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
     const Token = Cookies.get('accessToken') || '';
    setBuyerId(userID);
    setToken(Token)
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });
  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
    getBuyerID();
  }, []);
  useEffect(() => {
    if (!buyerData?.address) {
      return;
    }

    const {
      addressLine1 = '',
      addressLine2 = '',
      city = '',
      state = '',
      country = '',
      zipCode = '',
    } = buyerData.address || {};

    if (
      !addressLine1 &&
      !addressLine2 &&
      !city &&
      !state &&
      !country &&
      !zipCode
    ) {
      return;
    }

    const derivedId = `buyer-address-${[
      addressLine1,
      city,
      state,
      zipCode,
    ]
      .filter(Boolean)
      .join('-')}`;

    const updatedAddress: DeliveryAddress = {
      id: derivedId,
      addressLine1,
      addressLine2,
      city,
      state,
      country,
      zipCode,
    };

    setDeliveryAddresses((prev) => {
      const exists = prev.some((item) => item.id === derivedId);
      if (exists) {
        return prev.map((item) =>
          item.id === derivedId ? { ...item, ...updatedAddress } : item
        );
      }
      return [updatedAddress, ...prev];
    });

    setSelectedAddressId((prev) => prev || derivedId);
  }, [buyerData]);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.setFieldValue('deliveryAddresses', deliveryAddresses);
    }
  }, [deliveryAddresses]);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.setFieldValue(
        'selectedDeliveryAddressId',
        selectedAddressId
      );
    }
  }, [selectedAddressId]);
  const matchTopRfq = async (values:any,rfqId:any) => {
  try {
    await axios.post(
      `${PUBLIC_AI_TOP_MATCH}rfq/match`,
      {
        productName: productName,
        quantity: Number(values.quantity),
        unit: values?.unit,
        detailRequirements: values.detailRequirements,
        expiryDate: values.expiryDate,
        createdAt: new Date().toISOString(),
        id: rfqId,
      },
      {
        headers: {
          "Content-Type": "application/json",
          // Add auth token if required
          Authorization: `${token}`
        },
      }
    );
     setOpen(true);
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    throw error;
  }
};

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const maxFiles = 6;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('The selected file is empty. Please upload a valid file.');
        return;
      }

      if (file.size > maxFileSize) {
        toast.error(
          'One or more files exceed the 10 MB size limit. Please upload smaller files.'
        );
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error(
          'Unsupported file type detected. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.'
        );
        return;
      }

      if (values.attachments.length >= maxFiles) {
        toast.error('You can upload a maximum of 6 files.');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const fileExt = file.name.split('.').pop();
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newAttachments = structuredClone(values?.attachments || []);
        const newFile: any = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        newAttachments.push(newFile);
        setFiles(newAttachments);
        setFieldValue('attachments', newAttachments);
        toast.success('Uploaded');
      } catch (error) {
        toast.error(
          'File upload failed. Please check your file format and size, then try again.'
        );
      } finally {
        setIsLoading(false);
        toast.dismiss(toastId);
      }
    }
  };

  const handleProductNameChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const value = e.target.value;
    if (value.length <= 50) {
      setProductName(value);
      setFieldValue('productName', value);
      setError('');
      if (PROHIBITED_CHARS_REGEX.test(value)) {
        setError(
          'Special characters like !, $, ?, etc., are not allowed in product names.'
        );
      }
    } else {
      setError('Product name must not exceed 50 characters.');
    }
  };

  // Showing the status of kyc/kyb to user
  useEffect(() => {
    if (buyerData && getKycStatus(buyerData.kyc)) {
      setShowAddressPopup(true);
    }
  }, [buyerData]);
  const handleRaiseRequest = async (values: any) => {
    try {
      if (getKycStatus(buyerData?.kyc)) {
        setShowAddressPopup(true);
        return;
      }
      setLoading(true);
      const selectedDeliveryAddress = values?.deliveryAddresses?.find(
        (address: DeliveryAddress) =>
          address.id === values.selectedDeliveryAddressId
      );

      const inputPayload: Record<string, any> = {
        productName: productName,
        quantity: Number(values.quantity),
        unit: values?.unit,
        detailRequirements: values.detailRequirements,
        integrityTracker: values?.integrityTracker === 'Yes',
        attachments: files,
        expiryDate: values.expiryDate,
      };

      if (values?.preferredLocations?.length) {
        inputPayload.preferredLocations = values.preferredLocations;
      }

      if (values?.deliveryAddresses?.length) {
        inputPayload.deliveryAddresses = values.deliveryAddresses.map(
          (address: DeliveryAddress) => sanitizeAddress(address)
        );
      }

      if (selectedDeliveryAddress) {
        inputPayload.deliveryAddress = sanitizeAddress(selectedDeliveryAddress);
      }

      const { data } = await createOpenRFQ({
        variables: {
          input: inputPayload,
        },
      });
      trackMixpanelEvent(BUYER_RFQSELLER_RAISEDRFQ, {
        status: data?.createOpenRFQ?.success,
      });
      if (data?.createOpenRFQ?.success) {
        toast.success('Open RFQ Raised Successfully!');
        matchTopRfq(values,data?.createOpenRFQ?.rfqId)
      } else {
        toast.error(data?.createOpenRFQ?.message);
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  const initialValues: RaiseOpenRfqFormValues = {
    detailRequirements: '',
    integrityTracker: 'Yes',
    productName: '',
    quantity: '',
    attachments: [],
    unit: '',
    expiryDate: '',
    preferredLocations: [],
    deliveryAddresses: [],
    selectedDeliveryAddressId: null,
    expectedDeliveryDate: null,
  };
  return (
    <>
      <div className={styles.pageWrapper}>
        <div className={styles.inner}>
      
       
          <header className={styles.pageHeader}>
          <button
              onClick={() => router.back()}
              className={styles.backButton}
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className={styles.pageTitle}>Looking for Sellers &amp; Farmers</h1>
             
            </div>
          </header>
          <Formik
            innerRef={formRef}
            initialValues={initialValues}
            enableReinitialize={false}
            onSubmit={(values) => {
              handleRaiseRequest(values);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleSubmit,
              setFieldValue,
            }) => {
              const addPreferredLocation = (nextLocation: string) => {
                const normalized = nextLocation.trim();
                if (!normalized) {
                  return;
                }
                if (
                  values.preferredLocations.some(
                    (location) =>
                      location.toLowerCase() === normalized.toLowerCase()
                  )
                ) {
                  return;
                }
                const updated = [...values.preferredLocations, normalized];
                setFieldValue('preferredLocations', updated);
              };

              const handlePreferredLocationSubmit = () => {
                addPreferredLocation(preferredLocationInput);
                setPreferredLocationInput('');
              };

              const handlePreferredLocationKeyDown = (
                event: React.KeyboardEvent<HTMLInputElement>
              ) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handlePreferredLocationSubmit();
                }
              };

              const handleRemovePreferredLocation = (location: string) => {
                const updated = values.preferredLocations.filter(
                  (item) => item !== location
                );
                setFieldValue('preferredLocations', updated);
              };

              const handleSelectAddress = (address: DeliveryAddress) => {
                setSelectedAddressId(address.id);
                setFieldValue('selectedDeliveryAddressId', address.id);
              };

              const handleRemoveAddress = (
                event: React.MouseEvent<HTMLButtonElement>,
                address: DeliveryAddress
              ) => {
                event.stopPropagation();
                const isDefault = address.id.startsWith('buyer-address-');
                if (isDefault) {
                  toast.error(
                    'This address is linked to your profile and cannot be removed.'
                  );
                  return;
                }
                const updated = values.deliveryAddresses.filter(
                  (item) => item.id !== address.id
                );
                setDeliveryAddresses(updated);
                setFieldValue('deliveryAddresses', updated);
                if (selectedAddressId === address.id) {
                  const fallback = updated[0]?.id || null;
                  setSelectedAddressId(fallback);
                  setFieldValue('selectedDeliveryAddressId', fallback);
                }
              };

              const handleNewAddressFieldChange = (
                field: keyof NewDeliveryAddress,
                value: string
              ) => {
                setNewAddress((prev) => ({ ...prev, [field]: value }));
                if (addressErrors[field]) {
                  setAddressErrors((prevErrors) => {
                    const updatedErrors = { ...prevErrors };
                    delete updatedErrors[field];
                    return updatedErrors;
                  });
                }
              };

              const handleSaveNewAddress = () => {
                const requiredFields: (keyof NewDeliveryAddress)[] = [
                  'addressLine1',
                  'city',
                  'state',
                  'country',
                  'zipCode',
                ];
                const validationErrors: Partial<
                  Record<keyof NewDeliveryAddress, string>
                > = {};

                requiredFields.forEach((field) => {
                  if (!newAddress[field] || !newAddress[field]?.trim()) {
                    validationErrors[field] = 'This field is required.';
                  }
                });

                if (Object.keys(validationErrors).length) {
                  setAddressErrors(validationErrors);
                  return;
                }

                const id = `manual-address-${Date.now()}`;
                const addressToAdd: DeliveryAddress = {
                  id,
                  addressLine1: newAddress.addressLine1.trim(),
                  addressLine2: newAddress.addressLine2?.trim() || '',
                  city: newAddress.city.trim(),
                  state: newAddress.state.trim(),
                  country: newAddress.country.trim(),
                  zipCode: newAddress.zipCode.trim(),
                  contactName: newAddress.contactName?.trim(),
                  contactPhone: newAddress.contactPhone?.trim(),
                };

                const updated = [addressToAdd, ...values.deliveryAddresses];
                setDeliveryAddresses(updated);
                setFieldValue('deliveryAddresses', updated);
                setSelectedAddressId(id);
                setFieldValue('selectedDeliveryAddressId', id);
                setNewAddress(EMPTY_DELIVERY_ADDRESS);
                setAddressErrors({});
                setShowAddressForm(false);
              };

              const handleCancelNewAddress = () => {
                setShowAddressForm(false);
                setNewAddress(EMPTY_DELIVERY_ADDRESS);
                setAddressErrors({});
              };

              return (
                <>
                  <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.fieldGroup}>
                        <label
                          className={styles.fieldLabel}
                          htmlFor="productName"
                        >
                          Requirement Title
                          <span className={styles.required}>*</span>
                        </label>
                        <input
                          type="text"
                          id="productName"
                          name="productName"
                          className={styles.inputControl}
                          placeholder="Enter a title for your requirement"
                          value={productName}
                          onChange={(event) =>
                            handleProductNameChange(event, setFieldValue)
                          }
                          required
                        />
                        {error && <p className={styles.errorText}>{error}</p>}
                      </div>
                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Requirement Details
                          </h2>
                         
                        </div>
                      </header>
                
                      <div className={styles.fieldGroup}>
                        <label
                          className={styles.fieldLabel}
                          htmlFor="detailRequirements"
                        >
                          Requirement Description
                          <span className={styles.required}>*</span>
                        </label>
                        <textarea
                          id="detailRequirements"
                          name="detailRequirements"
                          className={styles.textareaControl}
                          rows={6}
                          placeholder="Describe what you need, key specifications, packaging details, quality standards, or certifications."
                          value={values.detailRequirements}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className={styles.fieldGroup}>
                        <div className={styles.sectionSubheader}>
                          <label className={styles.fieldLabel}>
                            Attachments
                          </label>
                          <span className={styles.helperText}>
                            Max size: 10 MB. Supported types: .jpg, .jpeg, .png, .pdf, .mp4. Maximum of 6 files.
                          </span>
                        </div>
                        <div className={styles.uploadArea}>
                          <input
                            id="attachment-upload"
                            type="file"
                            disabled={isLoading}
                            className={styles.uploadInput}
                            accept=".png,.jpeg,.jpg,.pdf,.mp4"
                            onChange={(event) =>
                              handleUploadDocx(event, values, setFieldValue)
                            }
                          />
                          <label
                            htmlFor="attachment-upload"
                            className={styles.uploadButton}
                          >
                            <div className={styles.uploadIcon}>
                              <i className="bi bi-upload"></i>
                            </div>
                            <span className={styles.uploadText}>Upload files</span>
                          </label>
                        </div>
                        {values.attachments?.length > 0 && (
                          <div className={styles.attachmentList}>
                            {values.attachments.map((media: any, index: number) => (
                              <div
                                key={media?.id || index}
                                className={styles.attachmentCard}
                              >
                                <div className={styles.attachmentPreview}>
                                  {media?.type === 'image' ? (
                                    <img
                                      alt={media?.name || 'attachment'}
                                      src={media?.url}
                                    />
                                  ) : media?.name?.toLowerCase().includes('doc') ||
                                    media?.name?.toLowerCase().includes('docx') ? (
                                    <img
                                      alt={media?.name || 'attachment'}
                                      src="https://cdn-icons-png.flaticon.com/512/3997/3997559.png"
                                    />
                                  ) : media?.type === 'video' ? (
                                    <i className="bi bi-file-earmark-play"></i>
                                  ) : (
                                    <img
                                      alt={media?.name || 'attachment'}
                                      src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
                                    />
                                  )}
                                </div>
                                <div className={styles.attachmentMeta}>
                                  <p className={styles.attachmentName}>
                                    {media?.name || media?.id}
                                  </p>
                                  <button
                                    type="button"
                                    className={styles.attachmentRemove}
                                    onClick={() => {
                                      const updatedMedias =
                                        values.attachments?.filter(
                                          (_: any, mediaIndex: number) =>
                                            mediaIndex !== index
                                        );
                                      setFiles(updatedMedias);
                                      setFieldValue('attachments', updatedMedias);
                                    }}
                                  >
                                    <i className="bi bi-x"></i>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {errors.attachments &&
                          touched.attachments &&
                          typeof errors.attachments === 'string' && (
                            <p className={styles.errorText}>
                              {errors.attachments}
                            </p>
                          )}
                      </div>
                    </section>

                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>Specify Needs</h2>
                        </div>
                      </header>
                      <div className={styles.specifyRow}>
                        <div className={styles.specifyItem}>
                          <p className={styles.specifyLabel}>
                            Required Quantity <span className={styles.required}>*</span>
                          </p>
                          <div className={styles.specifyValueRow}>
                            <input
                              id="quantity"
                              className={styles.specifyInput}
                              name="quantity"
                              placeholder="Enter quantity"
                              type="number"
                              min="1"
                              max="9999999999"
                              step="1"
                              value={values.quantity}
                              required
                              onChange={(event) => {
                                const inputValue = event.target.value;
                                if (
                                  inputValue === '' ||
                                  (parseInt(inputValue, 10) >= 1 &&
                                    parseInt(inputValue, 10) <= 9999999999)
                                ) {
                                  setFieldValue('quantity', inputValue);
                                }
                              }}
                              onKeyDown={(event) => {
                                if (event.key === '.' || event.key === '-') {
                                  event.preventDefault();
                                }
                              }}
                            />
                            <select
                              className={styles.specifySelect}
                              name="unit"
                              onChange={handleChange}
                              value={values.unit || ''}
                              required
                            >
                              <option value="" disabled>
                                Unit
                              </option>
                              <option value="tons">Tons</option>
                              <option value="kilograms">Kilograms</option>
                              <option value="meters">Meters</option>
                              <option value="units">Units</option>
                              <option value="liters">Litres</option>
                            </select>
                          </div>
                        </div>

                        <div className={`${styles.specifyItem} ${styles.trackerInline}`}>
                          <div className={styles.trackerInlineLabel}>
                            <span>Require Integrity Tracker?</span>
                            <ToolTip text="The Integrity Tracker monitors changes, maintains accuracy, and provides alerts if shipment data is updated unexpectedly. Opting in may increase the quotation amount.">
                              <span className={styles.tooltipTrigger}>i</span>
                            </ToolTip>
                          </div>
                          <select
                            className={`${styles.specifySelect} ${styles.inlineSelect}`}
                            value={values.integrityTracker}
                            onChange={(event) => {
                              setFieldValue(
                                'integrityTracker',
                                event.target.value as IntegrityTrackerOption
                              );
                              setOpenTracker(event.target.value === 'No');
                            }}
                          >
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        <div className={styles.specifyItem}>
                          <p className={styles.specifyLabel}>Expected Delivery Date</p>
                          <div className={styles.expectedDatePicker}>
                            <ReactDatePicker
                              placeholderText="DD/MM/YY"
                              dateFormat="dd/MM/yyyy"
                              selected={
                                values.expectedDeliveryDate
                                  ? new Date(values.expectedDeliveryDate as any)
                                  : null
                              }
                              onChange={(date) => {
                                setFieldValue('expectedDeliveryDate', date);
                              }}
                              minDate={new Date()}
                            />
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Preferred Vendor Location
                          </h2>
                        </div>
                      </header>
                      <div className={styles.fieldGroup}>
                        <label
                          className={styles.fieldLabel}
                          htmlFor="preferredLocationInput"
                        >
                          Choose location
                        </label>
                        <div className={styles.locationInputRow}>
                          <input
                            id="preferredLocationInput"
                            type="text"
                            className={styles.inputControl}
                            placeholder="Type a city, state, or country and press Enter"
                            value={preferredLocationInput}
                            onChange={(event) =>
                              setPreferredLocationInput(event.target.value)
                            }
                            onKeyDown={handlePreferredLocationKeyDown}
                          />
                        
                        </div>
                        {values.preferredLocations.length > 0 && (
                          <div className={styles.tagList}>
                            {values.preferredLocations.map((location) => (
                              <span key={location} className={styles.tag}>
                                {location}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemovePreferredLocation(location)
                                  }
                                  aria-label={`Remove ${location}`}
                                >
                                  <i className="bi bi-x"></i>
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                     
                    </section>

                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Delivery Address
                          </h2>
                        
                        </div>
                      </header>

                      <div className={styles.addressList}>
                        {values.deliveryAddresses.length > 0 ? (
                          values.deliveryAddresses.map((address) => {
                            const contactLine = [
                              address.contactName,
                              address.contactPhone,
                            ]
                              .filter(Boolean)
                              .join(', ');
                            const regionLine = [address.city, address.state, address.country]
                              .filter(Boolean)
                              .join(', ');

                            return (
                              <div
                                key={address.id}
                                className={`${styles.addressCard} ${
                                  values.selectedDeliveryAddressId === address.id
                                    ? styles.addressCardSelected
                                    : ''
                                }`}
                                role="button"
                                tabIndex={0}
                                onClick={() => handleSelectAddress(address)}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    handleSelectAddress(address);
                                  }
                                }}
                              >
                                <div className={styles.addressContent}>
                                  <p className={styles.addressTitle}>
                                    {address.contactName || 'Delivery Address'}
                                  </p>
                                  <p className={styles.addressLine}>
                                    {address.addressLine1}
                                    {address.addressLine2
                                      ? `, ${address.addressLine2}`
                                      : ''}
                                  </p>
                                  <p className={styles.addressLine}>
                                    {regionLine}
                                    {address.zipCode ? `, ${address.zipCode}` : ''}
                                  </p>
                                  {contactLine && (
                                    <p className={styles.addressLine}>{contactLine}</p>
                                  )}
                                  {!address.id.startsWith('buyer-address-') && (
                                    <button
                                      type="button"
                                      className={styles.removeAddressLink}
                                      onClick={(event) => handleRemoveAddress(event, address)}
                                    >
                                      Remove
                                    </button>
                                  )}
                                </div>
                                <div className={styles.addressRadio}>
                                  <input
                                    type="radio"
                                    name="selectedDeliveryAddress"
                                    checked={
                                      values.selectedDeliveryAddressId === address.id
                                    }
                                    onChange={() => handleSelectAddress(address)}
                                  />
                                  <span></span>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className={styles.emptyAddressState}>
                            <p>No delivery address added yet.</p>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className={styles.addAddressButton}
                        onClick={() => setShowAddressForm(true)}
                      >
                        + Add New Address
                      </button>

                      {showAddressForm && (
                        <div className={styles.addressForm}>
                          <div className={styles.formRow}>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressLine1"
                              >
                                Address Line 1
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressLine1"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.addressLine1}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'addressLine1',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.addressLine1 && (
                                <p className={styles.errorText}>
                                  {addressErrors.addressLine1}
                                </p>
                              )}
                            </div>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressLine2"
                              >
                                Address Line 2
                              </label>
                              <input
                                id="newAddressLine2"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.addressLine2}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'addressLine2',
                                    event.target.value
                                  )
                                }
                              />
                            </div>
                          </div>

                          <div className={styles.formRow}>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressCity"
                              >
                                City
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressCity"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.city}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'city',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.city && (
                                <p className={styles.errorText}>
                                  {addressErrors.city}
                                </p>
                              )}
                            </div>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressState"
                              >
                                State / Province
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressState"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.state}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'state',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.state && (
                                <p className={styles.errorText}>
                                  {addressErrors.state}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className={styles.formRow}>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressCountry"
                              >
                                Country
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressCountry"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.country}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'country',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.country && (
                                <p className={styles.errorText}>
                                  {addressErrors.country}
                                </p>
                              )}
                            </div>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressZip"
                              >
                                Zip / Postal Code
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressZip"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.zipCode}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'zipCode',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.zipCode && (
                                <p className={styles.errorText}>
                                  {addressErrors.zipCode}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className={styles.addressFormActions}>
                            <button
                              type="button"
                              className={styles.ghostButton}
                              onClick={handleCancelNewAddress}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className={styles.primaryButton}
                              onClick={handleSaveNewAddress}
                            >
                              Save address
                            </button>
                          </div>
                        </div>
                      )}
                    </section>

                    <div className={styles.footerBar}>
                      <div className={styles.footerDateField}>
                        <span className={styles.visuallyHidden}>
                          RFQ Expiry Date
                        </span>
                        <div className={styles.footerDatePicker}>
                          <ReactDatePicker
                            showIcon
                            required
                            showTimeSelect
                            timeFormat="HH:mm:ss"
                            timeIntervals={15}
                            minDate={new Date()}
                            autoComplete="off"
                            placeholderText="RFQ Expiry Date"
                            filterTime={(time) => {
                              const now = new Date();
                              const selectedDate = new Date(time);
                              const isToday =
                                selectedDate.toDateString() === now.toDateString();
                              if (isToday) {
                                return selectedDate.getTime() > now.getTime();
                              }
                              return true;
                            }}
                            name="expiryDate"
                            dateFormat="dd/MM/yyyy HH:mm:ss"
                            icon={
                              <img
                                src={datepickerImage.src}
                                alt="datepicker"
                                className="cursor-pointer"
                              />
                            }
                            selected={
                              values.expiryDate
                                ? new Date(values.expiryDate as any)
                                : null
                            }
                            onChange={(date: any) => {
                              if (!date) {
                                setFieldValue('expiryDate', null);
                                return;
                              }
                              const now = new Date();
                              const selected = new Date(date);
                              const isToday =
                                selected.toDateString() === now.toDateString();
                              if (isToday && selected.getTime() <= now.getTime()) {
                                setFieldValue('expiryDate', now);
                                return;
                              }
                              setFieldValue('expiryDate', selected);
                            }}
                          />
                        </div>
                      </div>
                      <div className={styles.footerButtons}>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={() => router.back()}
                        >
                          Cancel
                        </button>
                        <button
                          className={styles.submitButton}
                          type="submit"
                          disabled={loading}
                        >
                          {!loading ? (
                            'Submit'
                          ) : (
                            <>
                              <span
                                className="spinner-border spinner-border-sm loader-btn"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span className="sr-only"> Loading...</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                  {openTracker && (
                    <IntegrityTracker
                      onClose={() => setOpenTracker(false)}
                      setFieldValue={setFieldValue}
                      setOpenTracker={setOpenTracker}
                    />
                  )}
                  {showAddressPopUp && (
                    <AddressModal
                      onClose={() => setShowAddressPopup(false)}
                      buyerData={buyerData}
                    />
                  )}
                </>
              );
            }}
          </Formik>
        </div>
      </div>
      <>
        {open && (
          <SucessModal
            title="RFQ Raised Successfully!"
            btnName="Go back to RFQ Tab"
            successHandler={() => {
              router.back();
              setOpen(false);
              window.location.href = '/app/rfq';
            }}
          />
        )}
      </>
    </>
  );
};

export default ViewRaisedDetails;
