'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useLazyQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import {
  ADD_REVIEW,
  LEGACY_GET_FEEDBACK_QUESTIONS,
  LIST_RATING_QUESTIONS_BY_ROLE,
} from 'apps/ppd/graphql/queries/new-rfq';
import styles from './rating.module.css';

interface RatingData {
  responsive: number;
  productAsDescribed: number;
  priceFair: number;
  packagingProper: number;
  comments: string;
}

type ReviewFlowKey =
  | 'ppdBuyer'
  | 'ppdSeller'
  | 'ppdGoxDeliveredToPpd'
  | 'ppdGoxDeliveredToBuyer';

interface SellerRatingSectionProps {
  orderId?: string;
  orderFlow?: string;
  orderDetailsData?: any;
  buyerRevieweeId?: string;
  sellerRevieweeId?: string;
  goxRevieweeId?: string;
  buyerCompanyName?: string;
  buyerCompanyAddress?: string;
  buyerCompanyImage?: string;
  sellerCompanyName?: string;
  sellerCompanyAddress?: string;
  sellerCompanyImage?: string;
  goxCompanyName?: string;
  goxCompanyAddress?: string;
  goxCompanyImage?: string;
  connectedOrdersData?: any;
  refetchConnectedOrders?: () => Promise<any>;
}

interface ReviewFlowConfig {
  key: ReviewFlowKey;
  toRole: string;
  target: string;
  legacyTarget: string;
  questions: [string, string, string, string];
}

interface RatingQuestion {
  id: string;
  question: string;
  sequence?: number;
  isActive?: boolean;
}

interface UploadedMediaFile {
  id: string;
  name: string;
  type: string;
  url: string;
}

const FLOW_CONFIG: ReviewFlowConfig[] = [
  {
    key: 'ppdBuyer',
    toRole: 'Buyer',
    target: 'Buyer',
    legacyTarget: 'Buyer',
    questions: [
      'Buyer requirement clarity',
      'Buyer communication quality',
      'Easy to work with?',
      'Fair negotiations?',
    ],
  },
  {
    key: 'ppdSeller',
    toRole: 'Seller',
    target: 'Seller',
    legacyTarget: 'Seller',
    questions: [
      'Was the raw material quality as expected?',
      'Was the quantity supplied accurate as per agreement?',
      'Was the material received in proper condition?',
      'Was the raw material prepared and packed appropriately for processing?',
    ],
  },
  {
    key: 'ppdGoxDeliveredToPpd',
    toRole: 'GoX (Inbound)',
    target: 'GoX (Inbound)',
    legacyTarget: 'Transx',
    questions: [
      'Was the raw material delivered in proper condition to the PPD facility?',
      'Was the delivery completed within the agreed timeframe?',
      'Was the material handled and transported properly?',
      'Was coordination during inbound delivery smooth and responsive?',
    ],
  },
  {
    key: 'ppdGoxDeliveredToBuyer',
    toRole: 'GoX (Outbound)',
    target: 'GoX (Outbound)',
    legacyTarget: 'Transx',
    questions: [
      'Was the shipment picked up from the PPD facility at the scheduled time?',
      'Was the final product handled and transported properly?',
      'Was communication during dispatch clear and professional?',
      'Was the overall logistics service reliable and efficient?',
    ],
  },
];

const createInitialRating = (): RatingData => ({
    responsive: 0,
    productAsDescribed: 0,
    priceFair: 0,
    packagingProper: 0,
    comments: '',
});

const createInitialRatingsState = (): Record<ReviewFlowKey, RatingData> => ({
  ppdBuyer: createInitialRating(),
  ppdSeller: createInitialRating(),
  ppdGoxDeliveredToPpd: createInitialRating(),
  ppdGoxDeliveredToBuyer: createInitialRating(),
});

const createInitialFilesState = (): Record<ReviewFlowKey, UploadedMediaFile[]> => ({
  ppdBuyer: [],
  ppdSeller: [],
  ppdGoxDeliveredToPpd: [],
  ppdGoxDeliveredToBuyer: [],
});

const ratingFieldOrder: Array<keyof Omit<RatingData, 'comments'>> = [
  'responsive',
  'productAsDescribed',
  'priceFair',
  'packagingProper',
];

const formatAddressValue = (address?: any): string => {
  if (!address) return 'N/A';
  if (Array.isArray(address)) {
    return formatAddressValue(address[0]);
  }
  const parts = [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.zipCode || address.pincode || address.postalCode,
  ].filter(Boolean);
  return parts.join(' ') || 'N/A';
};

export default function SellerRatingSection({
  orderId,
  orderFlow,
  orderDetailsData,
  buyerRevieweeId,
  sellerRevieweeId,
  goxRevieweeId,
  buyerCompanyName,
  buyerCompanyAddress,
  buyerCompanyImage,
  sellerCompanyName,
  sellerCompanyAddress,
  sellerCompanyImage,
  goxCompanyName,
  goxCompanyAddress,
  goxCompanyImage,
  connectedOrdersData,
  refetchConnectedOrders,
}: SellerRatingSectionProps) {
  const resolvedOrderId = orderId || orderDetailsData?.id || '';
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [ratingsByFlow, setRatingsByFlow] = useState<
    Record<ReviewFlowKey, RatingData>
  >(createInitialRatingsState);
  const [questionsByFlow, setQuestionsByFlow] = useState<
    Partial<Record<ReviewFlowKey, RatingQuestion[]>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [submittedSteps, setSubmittedSteps] = useState<Record<ReviewFlowKey, boolean>>({
    ppdBuyer: false,
    ppdSeller: false,
    ppdGoxDeliveredToPpd: false,
    ppdGoxDeliveredToBuyer: false,
  });
  const [isNewReviewApiSupported, setIsNewReviewApiSupported] = useState(
    process.env.NEXT_PUBLIC_ENABLE_NEW_REVIEW_API === 'true'
  );
  const [filesByFlow, setFilesByFlow] = useState<
    Record<ReviewFlowKey, UploadedMediaFile[]>
  >(createInitialFilesState);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const legacyTargetByRoleRef = useRef<Record<string, string>>({});
  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [getFeedbackQuestions] = useLazyQuery(LEGACY_GET_FEEDBACK_QUESTIONS);
  const [addReview] = useMutation(ADD_REVIEW);
  const flowSignal = [
    orderFlow,
    orderDetailsData?.rfqType,
    orderDetailsData?.sourcing,
    orderDetailsData?.serviceType,
    orderDetailsData?.title,
    orderDetailsData?.description,
    orderDetailsData?.transxOrderDetails?.[0]?.serviceType,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();
  const isBspgFlow = flowSignal.includes('BSPG') || flowSignal.includes('BSGP');
  const matchesOrderRecord = (item: any) => {
    const candidateIds = [
      item?.id,
      item?.poId,
      item?.orderId,
      item?.transxId,
      item?.mainOrderId,
      item?.sellerId,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);
    const currentIds = [
      resolvedOrderId,
      orderDetailsData?.id,
      buyerRevieweeId,
      sellerRevieweeId,
      goxRevieweeId,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    return candidateIds.some((candidateId) => currentIds.includes(candidateId));
  };
  const connectedOrder = connectedOrdersData?.order || null;
  const connectedSellerOrder =
    connectedOrdersData?.sellerOrders?.find((item: any) => matchesOrderRecord(item)) ||
    connectedOrdersData?.sellerOrders?.[0] ||
    null;
  const connectedTransxOrder =
    connectedOrdersData?.transxOrders?.find((item: any) => matchesOrderRecord(item)) ||
    connectedOrdersData?.transxOrders?.[0] ||
    null;
  const matchedTransxOrderDetail =
    Array.isArray(orderDetailsData?.transxOrderDetails)
      ? orderDetailsData.transxOrderDetails.find((item: any) =>
          matchesOrderRecord(item)
        ) || orderDetailsData.transxOrderDetails[0]
      : null;
  const effectiveSubmittedSteps: Record<ReviewFlowKey, boolean> = {
    ppdBuyer:
      submittedSteps.ppdBuyer ||
      orderDetailsData?.isReviewAdded === true ||
      connectedOrder?.isReviewAdded === true,
    ppdSeller:
      submittedSteps.ppdSeller ||
      connectedSellerOrder?.isReviewAdded === true ||
      connectedOrder?.isReviewAdded === true,
    ppdGoxDeliveredToPpd:
      submittedSteps.ppdGoxDeliveredToPpd ||
      matchedTransxOrderDetail?.isTransxReviewAdded === true ||
      connectedTransxOrder?.isTransxReviewAdded === true ||
      connectedTransxOrder?.isReviewAdded === true,
    ppdGoxDeliveredToBuyer:
      submittedSteps.ppdGoxDeliveredToBuyer ||
      matchedTransxOrderDetail?.isTransxReviewAdded === true ||
      connectedTransxOrder?.isTransxReviewAdded === true ||
      connectedTransxOrder?.isReviewAdded === true,
  };
  const isReviewSubmitted = FLOW_CONFIG.every(
    (flow) => effectiveSubmittedSteps[flow.key]
  );

  const currentFlow = FLOW_CONFIG[currentStepIndex];
  const currentFlowKey = currentFlow.key;
  const currentRatings = ratingsByFlow[currentFlowKey];
  const currentFiles = filesByFlow[currentFlowKey];
  const currentQuestions =
    questionsByFlow[currentFlowKey]?.length
      ? ratingFieldOrder.map(
          (_, index) =>
            questionsByFlow[currentFlowKey]?.[index]?.question ||
            currentFlow.questions[index]
        )
      : currentFlow.questions;

  const getLegacyTargetCandidates = (role: string) => {
    if (role === 'Buyer') return ['Buyer', 'BUYER'];
    if (role === 'Seller') return ['Seller', 'SELLER'];
    if (role === 'Transx') return ['Transx', 'TRANSX'];
    if (role === 'Ppd') return ['Ppd', 'PPD'];
    return [role];
  };

  const isSchemaMismatchError = (error: any) => {
    const gqlErrors = [
      ...(error?.graphQLErrors || []),
      ...(error?.networkError?.result?.errors || []),
    ];
    if (
      gqlErrors.some(
        (e: any) =>
          String(e?.message || '').includes('Unknown type') ||
          String(e?.message || '').includes('Cannot query field')
      )
    ) {
      return true;
    }

    const msg = String(error?.message || '');
    return (
      msg.includes('Unknown type') ||
      msg.includes('Cannot query field') ||
      (msg.includes('status code 400') &&
        (msg.includes('ListRatingQuestionsByRoleInput') ||
          msg.includes('AddReviewInput') ||
          msg.includes('listRatingQuestionsByRole') ||
          msg.includes('addReview')))
    );
  };

  const isAlreadyReviewedError = (message?: string) =>
    String(message || '')
      .toLowerCase()
      .includes('already submitted a review');

  useEffect(() => {
    if (isReviewSubmitted) return;
    const nextPendingStep = FLOW_CONFIG.find(
      (flow) => !effectiveSubmittedSteps[flow.key]
    );
    if (!nextPendingStep) return;
    const nextIndex = FLOW_CONFIG.findIndex((flow) => flow.key === nextPendingStep.key);
    if (nextIndex >= 0 && nextIndex !== currentStepIndex) {
      setCurrentStepIndex(nextIndex);
    }
  }, [currentStepIndex, effectiveSubmittedSteps, isReviewSubmitted]);

  useEffect(() => {
    const fetchQuestionsForCurrentStep = async () => {
      if (!isBspgFlow) return;

      try {
        if (isNewReviewApiSupported) {
          try {
            const { data } = await listRatingQuestionsByRole({
              variables: {
                input: {
                  orderFlow: 'BSPG',
                  fromRole: 'PPD',
                  toRole: currentFlow.toRole,
                },
              },
              fetchPolicy: 'network-only',
            });

            if (data?.listRatingQuestionsByRole?.success) {
              const apiItems: RatingQuestion[] = (
                data?.listRatingQuestionsByRole?.items || []
              )
                .filter((q: RatingQuestion) => q?.isActive !== false)
                .sort(
                  (a: RatingQuestion, b: RatingQuestion) =>
                    (a?.sequence || 0) - (b?.sequence || 0)
                );

              setQuestionsByFlow((prev) => ({
                ...prev,
                [currentFlowKey]: apiItems,
              }));
              return;
            }
          } catch (error: any) {
            if (isSchemaMismatchError(error)) {
              setIsNewReviewApiSupported(false);
            }
          }
        }

        const legacyRole = currentFlow.legacyTarget;
        const candidates = legacyTargetByRoleRef.current[legacyRole]
          ? [legacyTargetByRoleRef.current[legacyRole]]
          : getLegacyTargetCandidates(legacyRole);

        for (const candidate of candidates) {
          try {
            const { data } = await getFeedbackQuestions({
              variables: { target: candidate },
              fetchPolicy: 'network-only',
            });

            if (data?.getFeedbackQuestions?.success) {
              legacyTargetByRoleRef.current[legacyRole] = candidate;
              const fallbackItems: RatingQuestion[] = (
                data?.getFeedbackQuestions?.items || []
              ).filter((q: RatingQuestion) => q?.isActive !== false);

              setQuestionsByFlow((prev) => ({
                ...prev,
                [currentFlowKey]: fallbackItems,
              }));
              return;
            }
          } catch {
            // Try next candidate.
          }
        }
      } catch (error) {
        console.error('Failed to load rating questions:', error);
      }
    };

    fetchQuestionsForCurrentStep();
  }, [
    currentFlow.toRole,
    currentFlow.legacyTarget,
    currentFlowKey,
    getFeedbackQuestions,
    isBspgFlow,
    isNewReviewApiSupported,
    listRatingQuestionsByRole,
  ]);

  const handleStarClick = (
    flowKey: ReviewFlowKey,
    category: keyof Omit<RatingData, 'comments'>,
    value: number
  ) => {
    setRatingsByFlow((prev) => ({
      ...prev,
      [flowKey]: {
        ...prev[flowKey],
        [category]: value,
      },
    }));
  };

  const handleCommentChange = (
    flowKey: ReviewFlowKey,
    e: ChangeEvent<HTMLTextAreaElement>
  ) => {
    setRatingsByFlow((prev) => ({
      ...prev,
      [flowKey]: {
        ...prev[flowKey],
        comments: e.target.value,
      },
    }));
  };

  const getRevieweeByFlow = (): Record<ReviewFlowKey, string> => ({
    ppdBuyer: buyerRevieweeId || '',
    ppdSeller: sellerRevieweeId || '',
    ppdGoxDeliveredToPpd: goxRevieweeId || '',
    ppdGoxDeliveredToBuyer: goxRevieweeId || '',
  });
  const submitReviewStep = async (flow: ReviewFlowConfig) => {
    if (!resolvedOrderId) {
      toast.error('Order ID is required for review submission.');
      return false;
    }

    const revieweeByFlow: Record<ReviewFlowKey, string> = {
      ppdBuyer: buyerRevieweeId || '',
      ppdSeller: sellerRevieweeId || '',
      ppdGoxDeliveredToPpd: goxRevieweeId || '',
      ppdGoxDeliveredToBuyer: goxRevieweeId || '',
    };
    try {
      const revieweeId = revieweeByFlow[flow.key];
      const flowQuestions = questionsByFlow[flow.key] || [];

      if (!revieweeId) {
        return true;
      }

      const questionRatings = ratingFieldOrder
        .map((field, index) => {
          const questionId = flowQuestions[index]?.id;
          if (!questionId) return null;
          return {
            questionId,
            rating: Number(ratingsByFlow[flow.key][field] || 0),
          };
        })
        .filter((item): item is { questionId: string; rating: number } => !!item);

      const { data: submitData } = await addReview({
        variables: {
          input: {
            reviewMedia:
              filesByFlow[flow.key] && filesByFlow[flow.key].length > 0
                ? filesByFlow[flow.key].map((file) => ({
                    fileType: file.type,
                    fileUrl: file.url,
                  }))
                : null,
            comment: ratingsByFlow[flow.key].comments?.trim()
              ? ratingsByFlow[flow.key].comments.trim()
              : null,
            orderId: resolvedOrderId,
            questionRatings,
            reviewType: flow.key === 'ppdBuyer' ? 'Product' : 'Delivery',
            revieweeId,
            target: flow.target,
          },
        },
      });
      const success = !!submitData?.addReview?.success;
      const message = submitData?.addReview?.message || '';

      if (!success && isAlreadyReviewedError(message)) {
        return true;
      }

      if (!success) {
        throw new Error(message || `Failed to submit ${flow.toRole} review.`);
      }

      return true;
    } catch (error: any) {
      if (isSchemaMismatchError(error)) {
        setIsNewReviewApiSupported(false);
      }
      toast.error(error?.message || 'Failed to submit review.');
      return false;
    }
  };

  const handlePrimaryAction = async () => {
    if (isReviewSubmitted) return;

    await refetchConnectedOrders?.();

    if (effectiveSubmittedSteps[currentFlowKey]) {
      const nextPendingIndex = FLOW_CONFIG.findIndex(
        (flow, index) => index > currentStepIndex && !effectiveSubmittedSteps[flow.key]
      );
      if (nextPendingIndex >= 0) {
        setCurrentStepIndex(nextPendingIndex);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await submitReviewStep(currentFlow);
      if (!saved) return;

      const nextSubmitted = {
        ...submittedSteps,
        [currentFlowKey]: true,
      };
      setSubmittedSteps(nextSubmitted);

      const nextPendingIndex = FLOW_CONFIG.findIndex(
        (flow, index) =>
          index > currentStepIndex &&
          !(nextSubmitted[flow.key] || effectiveSubmittedSteps[flow.key])
      );

      if (nextPendingIndex >= 0) {
        setCurrentStepIndex(nextPendingIndex);
        return;
      }

      await refetchConnectedOrders?.();
      toast.success('Review submitted successfully.');
    } catch (error: any) {
      toast.error(error?.message || 'Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (flowKey: ReviewFlowKey, files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024;
    const maxFiles = 5;

    if (!allowedTypes.includes(file.type)) {
      toast.error(
        'Unsupported file type. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.'
      );
      return;
    }

    if (file.size > maxFileSize) {
      toast.error('File exceeds the 10 MB size limit. Please upload a smaller file.');
      return;
    }

    if ((filesByFlow[flowKey] || []).length >= maxFiles) {
      toast.error('You can upload a maximum of 5 files.');
      return;
    }

    const toastId = toast.loading('Uploading...');
    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const result: any = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
        file,
        { contentType: file.type }
      );
      const url = await Storage.get(result.key, { level: 'public' });
      const cleanUrl = String(url).split('?')[0];

      setFilesByFlow((prev) => ({
        ...prev,
        [flowKey]: [
          ...(prev[flowKey] || []),
          {
            id: result.key,
            name: file.name,
            type: file.type,
            url: cleanUrl,
          },
        ].slice(0, maxFiles),
      }));
      toast.success('Successfully uploaded');
    } catch (error) {
      console.error('File upload failed:', error);
      toast.error('File upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      toast.dismiss(toastId);
    }
  };

  const handleRemoveFile = (flowKey: ReviewFlowKey, indexToRemove: number) => {
    setFilesByFlow((prev) => ({
      ...prev,
      [flowKey]: prev[flowKey].filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const getCompanyDetails = (flowKey: ReviewFlowKey) => {
    if (flowKey === 'ppdBuyer') {
      const buyerAddress = connectedOrder?.buyer?.address
        ? formatAddressValue(connectedOrder?.buyer?.address)
        : buyerCompanyAddress;
      return {
        name:
          connectedOrder?.buyer?.businessName ||
          connectedOrder?.buyer?.fullName ||
          buyerCompanyName ||
          'Buyer Company Pvt. LTD',
        address: buyerAddress || 'N/A',
        image:
          connectedOrder?.buyer?.profileImage ||
          connectedOrder?.buyer?.image ||
          buyerCompanyImage,
        averageRating:
          connectedOrder?.averageRating ??
          orderDetailsData?.averageRating ??
          orderDetailsData?.productRating ??
          0,
      };
    }

    if (flowKey === 'ppdSeller') {
      const sellerAddress = connectedSellerOrder?.seller?.address
        ? formatAddressValue(connectedSellerOrder?.seller?.address)
        : sellerCompanyAddress;
      return {
        name:
          connectedSellerOrder?.seller?.businessName ||
          sellerCompanyName ||
          orderDetailsData?.seller?.businessName ||
          'Seller Company Pvt. LTD',
        address: sellerAddress || 'N/A',
        image:
          connectedSellerOrder?.seller?.profileImage ||
          connectedSellerOrder?.seller?.image ||
          sellerCompanyImage,
        averageRating:
          connectedSellerOrder?.averageRating ??
          connectedOrder?.averageRating ??
          orderDetailsData?.productRating ??
          0,
      };
    }

    const goxAddress = connectedTransxOrder?.transx?.address
      ? formatAddressValue(connectedTransxOrder?.transx?.address)
      : matchedTransxOrderDetail?.transx?.address
        ? formatAddressValue(matchedTransxOrderDetail?.transx?.address)
        : goxCompanyAddress;
    return {
      name:
        connectedTransxOrder?.transx?.businessName ||
        goxCompanyName ||
        matchedTransxOrderDetail?.transx?.businessName ||
        'CITY Transport Pvt. LTD',
      address: goxAddress || 'N/A',
      image:
        connectedTransxOrder?.transxImage ||
        connectedTransxOrder?.transx?.profileImage ||
        connectedTransxOrder?.transx?.image ||
        goxCompanyImage,
      averageRating:
        connectedTransxOrder?.averageRating ??
        matchedTransxOrderDetail?.averageRating ??
        0,
    };
  };

  const StarRating = ({
    flowKey,
    category,
    value,
  }: {
    flowKey: ReviewFlowKey;
    category: keyof Omit<RatingData, 'comments'>;
    value: number;
  }) => {
    return (
      <div className={styles.starRating}>
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`bi ${star <= value ? 'bi-star-fill' : 'bi-star'}`}
            onClick={() => handleStarClick(flowKey, category, star)}
            style={{
              color: star <= value ? '#E4A11B' : '#d1d5db',
              fontSize: '20px',
              cursor: 'pointer',
              marginRight: '4px',
              transition: 'color 0.2s ease',
            }}
          />
        ))}
      </div>
    );
  };

  const company = getCompanyDetails(currentFlowKey);
  const hasPendingStepAfterCurrent = FLOW_CONFIG.some(
    (flow, index) => index > currentStepIndex && !effectiveSubmittedSteps[flow.key]
  );

  if (isReviewSubmitted) {
    const submittedFlows = isBspgFlow ? FLOW_CONFIG : [currentFlow];
    return (
      <>
        {submittedFlows.map((flow) => {
          const submittedCompany = getCompanyDetails(flow.key);
          return (
            <div className={styles.ratingSection} key={`submitted-${flow.key}`}>
              <div className={styles.companyHeader}>
                <div className={styles.companyInfo}>
                  <div className={styles.companyLogo}>
                    {submittedCompany.image ? (
                      <img src={submittedCompany.image} alt={submittedCompany.name} />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" className={styles.flameIcon}>
                        <path
                          d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z"
                          fill={`url(#flameGradientPpdSubmitted-${flow.key})`}
                        />
                        <defs>
                          <linearGradient
                            id={`flameGradientPpdSubmitted-${flow.key}`}
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#FF8C00" />
                            <stop offset="100%" stopColor="#FFD700" />
                          </linearGradient>
                        </defs>
                      </svg>
                    )}
                  </div>
                    <div className={styles.companyText}>
                      <div className={styles.companyNameRow}>
                        <div className={styles.companyName}>{submittedCompany.name}</div>
                        <div className={styles.companyStars}>
                          {[...Array(5)].map((_, i) => (
                          <svg
                            key={`submitted-company-star-${flow.key}-${i}`}
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill={
                              i <
                              Math.max(
                                0,
                                Math.min(
                                  5,
                                  Math.floor(Number(submittedCompany.averageRating || 0))
                                )
                              )
                                ? '#FFB800'
                                : '#E5E7EB'
                            }
                            className={styles.starIcon}
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    <div className={styles.companyAddress}>{submittedCompany.address}</div>
                  </div>
                </div>
                <div className={styles.ratingButtons}>
                  <button className={styles.noThanksButton} disabled>
                    Feedback Submitted
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </>
    );
  }

  return (
    <div className={styles.ratingSection}>
      <div className={styles.companyHeader}>
        <div className={styles.companyInfo}>
          <div className={styles.companyLogo}>
            {company.image ? (
              <img src={company.image} alt={company.name} />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className={styles.flameIcon}>
                <path
                  d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z"
                  fill="url(#flameGradientPpd)"
                />
                <defs>
                  <linearGradient
                    id="flameGradientPpd"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#FF8C00" />
                    <stop offset="100%" stopColor="#FFD700" />
                  </linearGradient>
                </defs>
              </svg>
            )}
          </div>
          <div className={styles.companyText}>
            <div className={styles.companyNameRow}>
              <div className={styles.companyName}>{company.name}</div>
              <div className={styles.companyStars}>
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={`company-star-${currentFlowKey}-${i}`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill={
                      i <
                      Math.max(
                        0,
                        Math.min(5, Math.floor(Number(company.averageRating || 0)))
                      )
                        ? '#FFB800'
                        : '#E5E7EB'
                    }
                    className={styles.starIcon}
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
            </div>
            <div className={styles.companyAddress}>{company.address}</div>
          </div>
        </div>
        <div className={styles.ratingButtons}>
          <button
            className={styles.giveRatingButton}
            onClick={handlePrimaryAction}
            disabled={isSubmitting || isReviewSubmitted}
          >
            {isSubmitting
              ? 'Submitting...'
              : hasPendingStepAfterCurrent
                ? 'Next'
                : 'Submit'}
          </button>
        </div>
      </div>

      <div className={styles.ratingHeader}>
        <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
      </div>

      <div className={styles.ratingQuestions}>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentQuestions[0]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[0]}
              value={currentRatings.responsive}
            />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentQuestions[1]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[1]}
              value={currentRatings.productAsDescribed}
            />
          </div>
        </div>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentQuestions[2]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[2]}
              value={currentRatings.priceFair}
            />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentQuestions[3]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[3]}
              value={currentRatings.packagingProper}
            />
          </div>
        </div>
      </div>

      <div className={styles.ratingComments}>
        <textarea
          className={styles.commentsTextarea}
          placeholder="Type your Comments (optional)"
          value={currentRatings.comments}
          onChange={(e) => handleCommentChange(currentFlowKey, e)}
          rows={4}
        />
      </div>

      <div className={styles.uploadRow}>
        <input
          ref={fileInputRef}
          type="file"
          className={styles.hiddenInput}
          onChange={(e) => {
            handleFileUpload(currentFlowKey, e.target.files);
            e.target.value = '';
          }}
          accept="image/jpeg,image/jpg,image/png,application/pdf,video/mp4"
          disabled={isUploading || currentFiles.length >= 5}
        />
        <button
          type="button"
          className={styles.uploadButton}
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || currentFiles.length >= 5}
        >
          <i className="bi bi-cloud-upload" style={{ marginRight: '8px' }}></i>
          Upload Media
        </button>
        <span className={styles.uploadNote}>
          Attach any supporting document (optional) Note your can upload maximum 5 document
        </span>
      </div>

      {currentFiles.length > 0 && (
        <div className={styles.uploadedFiles}>
          {currentFiles.map((file, index) => (
            <div key={`${file.id}-${index}`} className={styles.uploadedFileItem}>
              <span className={styles.uploadedFileName}>{file.name}</span>
              <button
                type="button"
                className={styles.removeFileButton}
                onClick={() => handleRemoveFile(currentFlowKey, index)}
              >
                <i className="bi bi-x"></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

