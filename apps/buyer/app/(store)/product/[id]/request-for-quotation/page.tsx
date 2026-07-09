'use client';

import { Formik } from 'formik';
import { formatUnit } from '@wtx/helper';
import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import DatePicker from 'react-datepicker';
import { useQuery, useMutation } from '@apollo/client';
// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import datepickerImage from '../../../../../assets/datepicker.png';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import cloudUploadIcon from '../../../../../assets/cloudUploadIcon.png';
import deleteIcon from '../../../../../assets/deleteIcon.png';
import { GET_PRODUCT, GET_PROFILE_INFO } from '../../../../../graphql/queries';
import { CREATE_INVITED_RFQ } from '../../../../../graphql/mutation/index';
import Counter from '../../../../../components/cartCounter/cartCounter';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import { getKycStatus, handleRequestKyc } from 'apps/buyer/utils/functions';
import { Spinner } from '@wtx/shared/ui';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_QUATATAION_RAISED } from 'apps/buyer/constants/mix_panel_constant';
import { Storage } from 'aws-amplify';
import requestProductQuoteValidationSchema, { createValidationSchema } from 'apps/buyer/validations/requestProductQuoteValidation';
import Cookies from 'js-cookie';
import WarningModal from 'apps/buyer/components/modal/WarningModal';
import KycStartModal from 'apps/buyer/components/modal/kyc/KycStartModal';
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';
import { ArrowLeft } from 'lucide-react';
import { IoWarning } from 'react-icons/io5';

const RequestForQuotation = (props: any) => {
  const id = props?.params?.id;
  const router = useRouter();
  // check if sample product
  const searchParams = useSearchParams();
  const isSampleProduct = searchParams.get('isSampleProduct') === 'true';

  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<any>([]);
  const totalItems = Number(window.localStorage.getItem('itemUnit')) || 1;
  const [buyerId, setBuyerId] = useState<string>(Cookies.get('userId') || '');
  const [count, setCount] = useState(totalItems);
  const [formattedTotalPrice, setFormattedTotalPrice] = useState('0.00');
  const [createInvitedRFQ] = useMutation(CREATE_INVITED_RFQ);
  const [loading, setLoading] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [openTracker, setOpenTracker] = useState(false);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [isTooltipActive, setIsTooltipActive] = useState(false);
  const [tooltipPlacement, setTooltipPlacement] = useState<'top' | 'bottom'>('top');
  const [tooltipShift, setTooltipShift] = useState(0);
  const tooltipRef = useRef<HTMLSpanElement | null>(null);
  const tooltipBubbleRef = useRef<HTMLSpanElement | null>(null);

  // Onboarding and KYC modal states
  const [showOnboardingAlert, setShowOnboardingAlert] = useState<boolean>(false);
  const [showKycModal, setShowKycModal] = useState<boolean>(false);
  const [alertText, setAlertText] = useState<{ line1: string; line2: string }>({
    line1: '',
    line2: ''
  });
  const [pendingFormValues, setPendingFormValues] = useState<any>(null);
  const [kycLoading, setKycLoading] = useState<boolean>(false);
  const [RequestKYC] = useMutation(REQUEST_KYC);

  const { data: profileData, refetch: refetchProfile } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });
  const buyerData = profileData?.getBuyer?.data;
  // buyerId initialized from cookie so profile query runs immediately
  useEffect(() => {
    window.localStorage.setItem('itemUnit', String(count ?? 0));
  }, [count]);
  const { data, loading: productloading } = useQuery(GET_PRODUCT, {
    variables: { getProductId: id },
  });

  const initialState = {
    expectedDeliveryDate: null as Date | null,
    details: '',
    date: '',
    specification: '',
    integrity_tracker: '',
    attachments: [],
  };

  // product details
  const product = data ? data.getProduct.data : {};
  const isLivestockProduct = useMemo(() => {
    const productType = String(
      product?.productType || product?.attributes?.productType || ''
    ).toLowerCase();
    return productType === 'livestock';
  }, [product?.productType, product?.attributes?.productType]);
  const pricePerUnit = isSampleProduct
    ? product?.samplePricePerPiece
    : product?.discountedPrice ?? product?.unitPrice;
  const unitLabel = isSampleProduct
    ? product?.sampleUnit || product?.unitType
    : product?.unitType;
  const minQuantityValue = isSampleProduct ? 1 : product?.minQuantity || 1;

  const handleSetCount = (value: number | string) => {
    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
      setCount(minQuantityValue);
      return;
    }
    setCount(Math.max(minQuantityValue, parsed));
  };
  useEffect(() => {
    setCount((prev) => {
      const nextCount = Math.max(minQuantityValue, prev || 0);
      window.localStorage.setItem('itemUnit', String(nextCount));
      return nextCount;
    });
  }, [minQuantityValue]);
  const selectedQuantity = Number(count) || 0;
  const minOrderLabel = isSampleProduct
    ? product?.sampleQuantityMax && product?.sampleUnit
      ? `${product.sampleQuantityMax} ${formatUnit(product.sampleUnit)}`
      : 'N/A'
    : product?.minQuantity && product?.unitType
      ? `${product.minQuantity} ${formatUnit(product.unitType)}`
      : 'N/A';
  const unitPriceNumber = Number(pricePerUnit || 0) || 0;
  const formattedUnitPrice = unitPriceNumber.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const totalPrice = unitPriceNumber * selectedQuantity;
  const parsedAddresses = (() => {
    try {
      return buyerData?.address ? JSON.parse(buyerData.address) : [];
    } catch (e) {
      return [];
    }
  })();
  const formatAddressLine = (address: any) => {
    if (!address) return '';
    const parts = [
      address?.address_line1,
      address?.address_line2,
      address?.city,
      address?.state,
      address?.country,
      address?.postal_code,
    ].filter(Boolean);
    return parts.join(', ');
  };
  const formatContactLine = (address: any) => {
    if (!address) return '';
    const parts = [
      address?.name || address?.contactPerson,
      address?.phone || address?.mobile,
      address?.email,
    ].filter(Boolean);
    return parts.join(', ');
  };
  useEffect(() => {
    setFormattedTotalPrice(
      totalPrice.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }, [totalPrice]);
  // For showing the kyb/kyc status to user
  useEffect(() => {
    setSelectedAddressIndex(0);
  }, [buyerData?.address]);

  // Ensure profile is refetched once buyerId is set
  useEffect(() => {
    if (buyerId && typeof refetchProfile === 'function') {
      refetchProfile();
    }
  }, [buyerId]);

  // Auto-show onboarding / KYC modal when profile indicates missing steps
  useEffect(() => {
    if (!buyerData) {
      // fallback to localStorage profile if server profile not yet available
      const stored = typeof window !== 'undefined' ? window.localStorage.getItem('profile') : null;
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (!parsed?.onboardedStatus) {
            setAlertText({ line1: 'Please complete your onboarding before raising an RFQ.', line2: 'To complete onboarding, please click Yes.' });
            setShowOnboardingAlert(true);
            return;
          }
          if (getKycStatus(parsed?.kyc)) {
            setShowKycModal(true);
            return;
          }
        } catch (err) {
          console.error('profile parse error', err);
        }
      }
      return;
    }

    try {
      if (!buyerData?.onboardedStatus) {
        setAlertText({ line1: 'Please complete your onboarding before raising an RFQ.', line2: 'To complete onboarding, please click Yes.' });
        setShowOnboardingAlert(true);
        return;
      }
      // If KYC object is missing (null/undefined), treat as not started and show KYC modal
      if (buyerData?.kyc == null) {
        setShowKycModal(true);
        return;
      }
      if (getKycStatus(buyerData?.kyc)) {
        setShowKycModal(true);
        return;
      }
    } catch (err) {
      console.error(err);
    }
  }, [buyerData]);

  // Check onboarding and KYC status before raising RFQ
  const checkAndRaiseRFQ = (values: any) => {
    const isOnboardingComplete = buyerData && buyerData?.onboardedStatus;

    if (!isOnboardingComplete) {
      setPendingFormValues(values);
      setShowOnboardingAlert(true);
      setAlertText({
        line1: 'Please complete your onboarding before raising an RFQ.',
        line2: 'To complete onboarding, please click Yes.'
      });
      return;
    }

    // If KYC is missing, prompt user to start KYC
    if (buyerData?.kyc == null) {
      setPendingFormValues(values);
      setShowKycModal(true);
      return;
    }

    const rawKycFlag = getKycStatus(buyerData?.kyc ?? null);
    const isKycDone = !rawKycFlag;

    if (!isKycDone) {
      setPendingFormValues(values);
      setShowKycModal(true);
      return;
    }

    // Both checks passed, proceed with raising RFQ
    handleRaiseRequest(values);
  };

  const handleOnboardingRedirect = () => {
    setShowOnboardingAlert(false);
    router.push('/onboarding');
  };

  const handleKycStart = async () => {
    setKycLoading(true);
    try {
      // Use shared helper (same as dashboard) to start KYC flow
      await handleRequestKyc(() => RequestKYC({ variables: { userId: buyerId, userType: 'BUYER' } }));
      setShowKycModal(false);
      // Keep same post-start behavior as dashboard: navigate to dashboard
      router.push('/app/dashboard');
    } catch (error) {
      console.error('KYC request failed:', error);
    } finally {
      setKycLoading(false);
    }
  };

  const updateTooltipPosition = () => {
    if (!tooltipRef.current || !tooltipBubbleRef.current) return;
    const containerRect = tooltipRef.current.getBoundingClientRect();
    const bubbleRect = tooltipBubbleRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const spaceAbove = containerRect.top;
    const spaceBelow = viewportHeight - containerRect.bottom;

    const nextPlacement =
      spaceAbove >= bubbleRect.height + 12
        ? 'top'
        : spaceBelow >= bubbleRect.height + 12
          ? 'bottom'
          : spaceBelow >= spaceAbove
            ? 'bottom'
            : 'top';
    setTooltipPlacement(nextPlacement);

    let shift = 0;
    const bubbleLeft = containerRect.right - bubbleRect.width;
    const bubbleRight = containerRect.right;
    const minLeft = 8;
    const maxRight = viewportWidth - 8;

    if (bubbleLeft < minLeft) {
      shift += minLeft - bubbleLeft;
    }
    if (bubbleRight + shift > maxRight) {
      shift -= bubbleRight + shift - maxRight;
    }
    setTooltipShift(shift);
  };

  useEffect(() => {
    if (!isTooltipActive) return;
    const handleReposition = () => updateTooltipPosition();
    handleReposition();
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isTooltipActive]);

  const handleRaiseRequest = async (values: any) => {
    if (!isSampleProduct && Number(count) < minQuantityValue) {
      toast.error('Please add quantity greater than minimum order quantity');
      return;
    }
    const quantityToSend = Number(count) || 0;
    const expectedPriceToSend = totalPrice;

    const payload = {
      input: {
        additionalNotes: values?.details,
        expectedDeliveryDate: values?.expectedDeliveryDate,
        expiryDate: values?.date,
        productId: id,
        quantity: quantityToSend,
        expectedPrice: expectedPriceToSend,
        integrityTracker:
          !isLivestockProduct && values?.integrity_tracker === 'Yes'
            ? true
            : false,
        isSampleOrder: isSampleProduct,
        ...(isSampleProduct && {
          customizationDetails: files,
        }),
        ...(files && files.length > 0 ? { attachments: files } : {}),
      },
    };

    try {
      setLoading(true);
      const { data } = await createInvitedRFQ({
        variables: payload,
      });
      trackMixpanelEvent(BUYER_PRODUCT_QUATATAION_RAISED, {
        product_id: id,
        status: data?.createInvitedRFQ?.success,
      });
      if (!data?.createInvitedRFQ?.success) {
        toast.error(data?.createInvitedRFQ?.message);
      } else {
        toast.success('Request for quotation raised successfully');
        window.location.href = `/app/new-rfq`;

      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      console.log('error', err);
      setLoading(false);
    }
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size === 0) {
        toast.error('File is empty.');
        return;
      }
      if (e.target.files[0].size > 10485760) {
        toast.error('The file is too large.');
        return;
      }
      if (values.attachments.length >= 6) {
        toast.error('You can only upload up to 6 attachments.');
        return;
      }
      if (e.target.files[0].type === 'video/mp4') {
        toast.error('File type not supported');
        return;
      }
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values?.attachments);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        newState?.push(temp);
        toast.success('Uploaded');
        setFiles(newState);
        setFieldValue('attachments', newState);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  return (
    <div
      className={`container-fluid custom-tab-container mt-10 px-0 px-lg-7 py-5`}
    >
      <div className="breadcrumb-bar">
        <div className=" p-0 m-0 max-width-none">
          <span className="breadcrumb-text">
            Home &gt; Product Details &gt; Raise Request for Quotation
          </span>
        </div>
      </div>
      <div className="container p-0 m-0 max-width-none">
        <div className="row p-0 m-0">
          <div className="col-lg-12 col-md-12 col-12 mt-2  p-lg-0 d-flex align-items-center">
            <ArrowLeft onClick={() => router.back()} />
            <h2 className="m-0 p-0 ms-2">Raise Request for Quotation</h2>
          </div>
        </div>
      </div>
      <Formik
        initialValues={initialState}
        enableReinitialize
        validationSchema={createValidationSchema(isLivestockProduct)}
        onSubmit={(values) => {
          checkAndRaiseRFQ(values);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          setFieldTouched,
          handleSubmit,
        }) => (
          <>
            <Spinner show={productloading}>
              <div className="p-5">
                <form onSubmit={handleSubmit}>
                  <div className="rfq-card">
                    <div className="rfq-card-header">
                      <h3 className="rfq-title mb-1">Product Details</h3>
                      <p className="rfq-title1 mb-0">
                        Specify your purchase details and let the supplier know
                        your requirements.
                      </p>
                    </div>
                    <div className="rfq-card-body">
                      <div className="rfq-card-row">
                        <div className="rfq-product-row">
                          <img
                            onError={({ currentTarget }) => {
                              currentTarget.onerror = null; // prevents looping
                              currentTarget.src =
                                'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                            }}
                            src={
                              product?.image ||
                              'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                            }
                            alt={product?.name}
                            className="rfq-product-thumb"
                          />
                          <div className="rfq-product-copy">
                            <h6 className="rfq-product-name mb-1">
                              {product?.name || 'N/A'}
                            </h6>
                            <p className="rfq-product-moq m-0">
                              MOQ: <strong>{minOrderLabel}</strong>
                            </p>
                          </div>
                        </div>
                        <div className="rfq-price-counter">
                          <p className="rfq-unit-price">
                            USD {formattedUnitPrice}
                            {unitLabel ? (
                              <span className="rfq-unit">/ {formatUnit(unitLabel)}</span>
                            ) : null}
                          </p>
                          <div className="rfq-quantity">
                            <Counter
                              count={count}
                              setCount={handleSetCount}
                              minQuantity={minQuantityValue}
                              unitType={unitLabel}
                              disabled={loading}
                              hideUnitLabel
                              formatValue={(value) =>
                                String(Number(value) || 0).padStart(2, '0')
                              }
                            />
                          </div>
                        </div>
                      </div>
                      <div className="rfq-total-row">
                        <span className="rfq-total-label">Total</span>
                        <span className="rfq-total-value">
                          $USD {formattedTotalPrice}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mb-4 mt-4">
                    <div className="rfq-section-card">
                      <div className="rfq-section-header">
                        <h5 className="rfq-section-title m-0">
                          Requirement Details 
                        </h5>
                      </div>
                      <div className="rfq-requirement-body">
                        <div className="rfq-requirement-input">
                          <textarea
                            name="details"
                            className={`rfq-requirement-textarea${errors?.details && touched?.details ? ' rfq-textarea-error' : ''}`}
                            id="textarea-input"
                            rows={6}
                            placeholder={`Example\nI'm looking for Sandhar salt suppliers in my region (Australia). I'm building a brand and need a reliable source who can provide high-quality Sandhar salt - approximately 1 ton per month - for product development and scaling.`}
                            value={values.details}
                            onChange={handleChange}
                            onBlur={() => setFieldTouched('details', true)}
                          />
                        </div>

                        {/* attachments */}
                        <div className="rfq-upload-row">
                          <div className="rfq-upload-area">
                            <input
                              className="cursor-pointer"
                              id={'idx_reg'}
                              type="file"
                              disabled={isLoading}
                              style={{ display: 'none' }}
                              accept=".png, .jpeg,.pdf, .jpg, .docx, .doc "
                              onChange={(e) =>
                                handleUploadDocx(e, values, setFieldValue)
                              }
                            />
                            <label htmlFor={'idx_reg'} className="rfq-upload-btn">
                              <img
                                src={cloudUploadIcon.src}
                                alt="upload"
                                className="me-2 rfq-upload-icon"
                              />
                              Add Document
                            </label>
                          </div>
                          <p className="rfq-upload-hint m-0">
                            You can upload up to 5 files (Images, PDF, or DOC).
                            Maximum size: 10MB each.
                          </p>
                        </div>

                        {values?.attachments?.length > 0 && (
                          <div className="rfq-upload-files">
                            {values?.attachments?.map((media: any, i: any) => (
                              <div key={i} className="rfq-upload-file">
                                <a
                                  className="rfq-upload-file-link"
                                  href={media?.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {media?.name || 'Attachment'}
                                </a>
                                <button
                                  type="button"
                                  className="rfq-upload-file-remove"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (_item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                >
                                  <img
                                    src={deleteIcon.src}
                                    alt="Remove"
                                    className="rfq-upload-file-remove-icon"
                                  />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      {errors?.details && touched?.details && (
                        <div className="rfq-error-message">
                          <IoWarning className="rfq-error-icon" size={15} />
                          <span>{errors?.details}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 rfq-specify-card">
                    <div className="rfq-specify-header">
                      <h5 className="rfq-section-title m-0">Specify Needs</h5>
                    </div>
                    <div className="rfq-specify-body">
                      <div className="rfq-specify-field">
                        <div className={`rfq-specify-input rfq-inline-input${errors?.expectedDeliveryDate && touched?.expectedDeliveryDate ? ' rfq-pill-error' : ''}`}>
                          <span className="rfq-inline-label">
                            Expected Delivery Date
                          </span>
                          <div className="rfq-specify-divider" />
                          <div className="rfq-inline-date">
                            <DatePicker
                              showIcon
                              toggleCalendarOnIconClick
                              minDate={new Date()}
                              name="expectedDeliveryDate"
                              dateFormat="dd/MM/yy"
                              placeholderText="DD/MM/YY"
                              icon={
                                <img
                                  src={datepickerImage.src}
                                  alt="calendar"
                                  className="cursor-pointer"
                                />
                              }
                              selected={values.expectedDeliveryDate}
                              className="rfq-inline-date-input"
                              onBlur={() => setFieldTouched('expectedDeliveryDate', true)}
                              onChange={(date: any) => {
                                setFieldValue('expectedDeliveryDate', date);
                              }}
                            />
                          </div>
                        </div>
                        {errors?.expectedDeliveryDate && touched?.expectedDeliveryDate && (
                          <div className="rfq-error-message">
                            <IoWarning className="rfq-error-icon" size={15} />
                            <span>{errors?.expectedDeliveryDate as string}</span>
                          </div>
                        )}
                      </div>
                      {!isLivestockProduct && (<div className="rfq-specify-field">
                        <div className={`rfq-specify-input rfq-inline-input${errors?.integrity_tracker && touched?.integrity_tracker ? ' rfq-pill-error' : ''}`}>
                          <div className="rfq-inline-label">
                            <span>Integrity Tracker required?</span>
                            <span
                              className="rfq-tooltip-container"
                              ref={tooltipRef}
                              onMouseEnter={() => {
                                setIsTooltipActive(true);
                                requestAnimationFrame(updateTooltipPosition);
                              }}
                              onMouseLeave={() => setIsTooltipActive(false)}
                            >
                              <span className="rfq-tooltip-trigger" aria-hidden="true">
                                ?
                              </span>
                              <span
                                className="rfq-tooltip-bubble"
                                ref={tooltipBubbleRef}
                                data-placement={tooltipPlacement}
                                style={
                                  {
                                    '--rfq-tooltip-shift': `${tooltipShift}px`,
                                  } as React.CSSProperties
                                }
                              >
                                <p className="m-0 mb-2">
                                  The Integrity Tracker is a World TradeX temperature and
                                  location sensor that provides real-time data on your
                                  shipment. By enabling this feature, you can:
                                </p>
                                <ul className="m-0 mb-2 ps-3">
                                  <li>
                                    <strong>Real-Time Monitoring:</strong> Track temperature
                                    and location changes instantly.
                                  </li>
                                  <li>
                                    <strong>Data Accuracy:</strong> Ensure your shipment data
                                    stays consistent from origin to destination.
                                  </li>
                                  <li>
                                    <strong>Instant Alerts:</strong> Receive notifications
                                    for any unexpected changes to prevent potential issues.
                                  </li>
                                  <li>
                                    <strong>Comprehensive Logs:</strong> Access detailed logs
                                    for auditing and compliance.
                                  </li>
                                </ul>
                                <p className="m-0 mb-2">
                                  Opting in strengthens the protection of your shipment,
                                  giving you full visibility into its journey.
                                </p>
                                <p className="m-0">
                                  <strong>Note:</strong> Enabling the Integrity Tracker may
                                  increase your quoted cost.
                                </p>
                              </span>
                            </span>
                          </div>
                          <div className="rfq-specify-divider" />
                          <select
                            className="rfq-inline-select"
                            name="integrity_tracker"
                            value={values.integrity_tracker}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFieldValue('integrity_tracker', val);
                              setOpenTracker(val === 'No');
                            }}
                            onBlur={() => setFieldTouched('integrity_tracker', true)}
                          >
                            <option value="">Select</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>
                        {errors?.integrity_tracker && touched?.integrity_tracker && (
                          <div className="rfq-error-message">
                            <IoWarning className="rfq-error-icon" size={15} />
                            <span>{errors?.integrity_tracker}</span>
                          </div>
                        )}
                      </div>)}
                    </div>
                  </div>
                  {/* <div className="rfq-address-card mt-4">
                    <div className="rfq-specify-header">
                      <h5 className="rfq-section-title m-0">
                        Add your Delivery address
                      </h5>
                    </div>
                    <div className="rfq-address-body">
                      {parsedAddresses?.length ? (
                        parsedAddresses.map((address: any, index: number) => {
                          const isActive = index === selectedAddressIndex;
                          return (
                            <label
                              key={`${address?.label || 'address'}-${index}`}
                              className={`rfq-address-option ${isActive ? 'active' : ''}`}
                              onClick={() => setSelectedAddressIndex(index)}
                            >
                              <div className="rfq-address-copy">
                                <p className="rfq-address-label m-0">
                                  {address?.label || address?.name || 'Address'}
                                </p>
                                <p className="rfq-address-line m-0">
                                  {formatAddressLine(address)}
                                </p>
                                <p className="rfq-address-line m-0">
                                  {formatContactLine(address)}
                                </p>
                              </div>
                              <span
                                className={`rfq-radio ${isActive ? 'checked' : ''}`}
                                aria-hidden
                              />
                              <input
                                type="radio"
                                name="selectedAddress"
                                value={index}
                                checked={isActive}
                                onChange={() => setSelectedAddressIndex(index)}
                                className="d-none"
                              />
                            </label>
                          );
                        })
                      ) : (
                        <p className="rfq-address-empty m-0">
                          No saved addresses found.
                        </p>
                      )}
                      <button type="button" className="rfq-address-add mt-2">
                        + Add new Address
                      </button>
                    </div>
                  </div> */}
                  <div className="rfq-footer">
                    <div className="rfq-footer-date">
                      <DatePicker
                        showIcon
                        toggleCalendarOnIconClick
                        showTimeSelect
                        timeFormat="HH:mm:ss"
                        timeIntervals={15}
                        minDate={new Date()}
                        autoComplete="off"
                        filterTime={(time) => {
                          const now = new Date();
                          const selectedDate = new Date(time);

                          const isToday =
                            selectedDate.toDateString() ===
                            now.toDateString();

                          // If today, allow only future times
                          if (isToday) {
                            return selectedDate.getTime() > now.getTime();
                          }

                          // If not today, allow all times
                          return true;
                        }}
                        name="date"
                        dateFormat="dd/MM/YYYY HH:mm:ss"
                        placeholderText="RFQ Expiry Date"
                        icon={
                          <img
                            src={datepickerImage.src}
                            alt="datepicker"
                            className="cursor-pointer"
                          />
                        }
                        selected={
                          values.date ? new Date(values.date) : null
                        }
                        className="rfq-footer-date-input"
                        onChange={(date: any) => {
                          const now = new Date();

                          const selected = new Date(date);

                          // If selected date is today and time is in the past, adjust to now
                          const isToday =
                            date.toDateString() === now.toDateString();
                          if (isToday && selected.getTime() <= now.getTime()) {
                            date = new Date(now.getTime()); // Or add 5 mins if needed
                          } else if (!isToday) {
                            // Optional: Reset time to 00:00:00 for future dates
                            // selected.setHours(0, 0, 0, 0);
                            date = selected;
                          }

                          setFieldValue('date', date);
                        }}
                      />
                      {errors?.date && touched?.date && (
                        <div className="rfq-error-message">
                          <IoWarning className="rfq-error-icon" size={15} />
                          <span>{errors?.date as string}</span>
                        </div>
                      )}
                    </div>
                    <div className="rfq-actions">
                      <button
                        type="button"
                        className=" rfq-action-secondary"
                        onClick={() => router.back()}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className=" rfq-action-primary d-flex align-items-center justify-content-center"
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
                            <span className="sr-only ms-2"> Loading...</span>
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
                {showOnboardingAlert && (
                  <WarningModal
                    handleAlert={handleOnboardingRedirect}
                    handleClose={() => setShowOnboardingAlert(false)}
                    textLine1={alertText.line1}
                    textLine2={alertText.line2}
                  />
                )}

                {/* KYC Start Modal */}
                <KycStartModal
                  open={showKycModal}
                  loading={kycLoading}
                  businessType="Individual"
                  onClose={() => setShowKycModal(false)}
                  onStart={handleKycStart}
                />
              </div>
            </Spinner>
          </>
        )}
      </Formik>
    </div>
  );
};

export default RequestForQuotation;

