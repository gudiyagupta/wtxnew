'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLazyQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import styles from './rating.module.css';
import {
  LIST_RATING_QUESTIONS_BY_ROLE,
  LEGACY_GET_FEEDBACK_QUESTIONS,
  ADD_REVIEW,
} from 'apps/seller/graphql/queries/new-rfq';
import {
  type ReviewStep,
  buildPendingReviewQueue,
  getBuyerRevieweeId,
  getPpdRevieweeId,
  getReviewCandidateIds,
  getReviewRecordId,
  getTransxRevieweeId,
  getUniqueOrderRecords,
  hasReviewTargetForStep,
  isReviewSubmittedForStep,
} from './review-utils';

interface RatingData {
  responsive: number;
  productAsDescribed: number;
  priceFair: number;
  packagingProper: number;
  comments: string;
}

type QueuedReviewStep = 'delivery';
type ReviewTarget = 'Buyer' | 'Transx' | 'Ppd';
type ReviewType = 'Product' | 'Delivery' | 'Order';

interface Question {
  id: string;
  question?: string;
  sequence?: number;
  isActive?: boolean;
}

interface MediaFile {
  id: string;
  name: string;
  type: string;
  url: string;
}

interface SellerRatingSectionProps {
  buyerCompanyName?: string;
  buyerCompanyAddress?: string;
  buyerCompanyImage?: string;
  deliveryCompanyName?: string;
  deliveryCompanyAddress?: string;
  deliveryCompanyImage?: string;
  orderDetailsData?: any;
  transxOrderDetails?: any;
  orderId?: string;
  onSuccess?: () => void;
  connectedOrdersData?: any;
  refetchConnectedOrders?: () => Promise<any>;
}

const EMPTY_RATING: RatingData = {
  responsive: 0,
  productAsDescribed: 0,
  priceFair: 0,
  packagingProper: 0,
  comments: '',
};

const STEP_CATEGORY_ORDER: Array<keyof Omit<RatingData, 'comments'>> = [
  'responsive',
  'productAsDescribed',
  'priceFair',
  'packagingProper',
];

const DEFAULT_QUESTIONS: Record<ReviewStep, string[]> = {
  buyer: [
    'Preparedness of buyer during pickup?',
    'Buyer communication quality?',
    'Was the loading process smooth?',
    'Buyer provided accurate shipment details?',
  ],
  delivery: [
    'Was the driver polite and responsive?',
    'Was the delivery on time?',
    'Was the packaging handled properly?',
    'Was the overall service worth the price?',
  ],
  ppd: [
    'Was the PPD coordination clear and responsive?',
    'Was the processing timeline communicated properly?',
    'Was the handling of goods at PPD satisfactory?',
    'Was the overall PPD service worth the price?',
  ],
};

const formatDateValue = (value?: string | null) => {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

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
  buyerCompanyName,
  buyerCompanyAddress,
  buyerCompanyImage,
  deliveryCompanyName,
  deliveryCompanyAddress,
  deliveryCompanyImage,
  orderDetailsData,
  transxOrderDetails,
  orderId,
  onSuccess,
  connectedOrdersData,
  refetchConnectedOrders,
}: SellerRatingSectionProps) {
  const resolvedOrderId = orderId || transxOrderDetails?.id || orderDetailsData?.id || '';
  const flowSignal = [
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
  const isBspgReviewFlow =
    flowSignal.includes('BSPG') ||
    flowSignal.includes('BSGP') ||
    flowSignal.includes('FINAL PICKUP FROM PPD') ||
    flowSignal.includes('BUYER > GOX');
  const [reviewStep, setReviewStep] = useState<ReviewStep>(
    isBspgReviewFlow ? 'delivery' : 'buyer'
  );
  const [ratingsByStep, setRatingsByStep] = useState<Record<ReviewStep, RatingData>>({
    buyer: { ...EMPTY_RATING },
    delivery: { ...EMPTY_RATING },
    ppd: { ...EMPTY_RATING },
  });
  const [uploadedFilesByStep, setUploadedFilesByStep] = useState<Record<ReviewStep, MediaFile[]>>({
    buyer: [],
    delivery: [],
    ppd: [],
  });
  const [questionsByStep, setQuestionsByStep] = useState<Record<ReviewStep, Question[]>>({
    buyer: [],
    delivery: [],
    ppd: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [submittedSteps, setSubmittedSteps] = useState<Record<ReviewStep, boolean>>({
    buyer: false,
    delivery: false,
    ppd: false,
  });
  const [completedQueuedReviewIds, setCompletedQueuedReviewIds] = useState<
    string[]
  >([]);
  const [isNewReviewApiSupported, setIsNewReviewApiSupported] = useState(
    process.env.NEXT_PUBLIC_ENABLE_NEW_REVIEW_API === 'true'
  );
  const legacyTargetByRoleRef = useRef<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const questionCacheRef = useRef<Record<string, Question[]>>({});

  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [getFeedbackQuestions] = useLazyQuery(LEGACY_GET_FEEDBACK_QUESTIONS);
  const [addReview] = useMutation(ADD_REVIEW);
  const isAlreadyReviewedError = (message?: string) => {
    const normalizedMessage = String(message || '').toLowerCase();

    return (
      normalizedMessage.includes('already submitted a review') ||
      normalizedMessage.includes('already review submitted') ||
      normalizedMessage.includes('review already submitted')
    );
  };

  useEffect(() => {
    setCompletedQueuedReviewIds([]);
    setSubmittedSteps({
      buyer: false,
      delivery: false,
      ppd: false,
    });
    questionCacheRef.current = {};
  }, [resolvedOrderId]);

  const matchesOrderRecord = (item: any) => {
    const candidateIds = getReviewCandidateIds(item);
    const currentIds = [
      resolvedOrderId,
      orderDetailsData?.id,
      transxOrderDetails?.id,
      transxOrderDetails?.transxId,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    return candidateIds.some((candidateId) => currentIds.includes(candidateId));
  };
  const connectedOrder = connectedOrdersData?.order || null;
  const primaryBuyerReviewOrder = orderDetailsData || connectedOrder || null;
  const primaryPpdReviewOrder =
    (hasReviewTargetForStep(connectedOrder, 'ppd') && connectedOrder) ||
    (hasReviewTargetForStep(orderDetailsData, 'ppd') && orderDetailsData) ||
    null;
  const connectedTransxOrders = getUniqueOrderRecords(
    Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : []
  );
  const connectedTransxOrder =
    connectedTransxOrders.find((item: any) => matchesOrderRecord(item)) ||
    connectedTransxOrders[0] ||
    null;
  const normalizeDeliveryReviewRecord = (item: any) => {
    const matchedDetail = Array.isArray(orderDetailsData?.transxOrderDetails)
      ? orderDetailsData.transxOrderDetails.find((detail: any) =>
        getReviewCandidateIds(detail).some((detailId) =>
          getReviewCandidateIds(item).includes(detailId)
        )
      )
      : null;

    if (!matchedDetail) {
      return item;
    }

    return {
      ...matchedDetail,
      ...item,
      isReviewAdded: item?.isReviewAdded ?? matchedDetail?.isReviewAdded,
      isTransxReviewAdded:
        item?.isTransxReviewAdded ?? matchedDetail?.isTransxReviewAdded,
    };
  };
  const deliveryReviewCandidates =
    connectedTransxOrders.length > 0
      ? connectedTransxOrders
      : hasReviewTargetForStep(transxOrderDetails, 'delivery')
        ? [transxOrderDetails]
        : hasReviewTargetForStep(orderDetailsData, 'delivery')
          ? [orderDetailsData]
          : [];
  const pendingDeliveryReviewSourceQueue = buildPendingReviewQueue(
    deliveryReviewCandidates,
    'delivery',
    normalizeDeliveryReviewRecord
  );
  const pendingDeliveryReviewQueue = useMemo(() => {
    if (!completedQueuedReviewIds.length) {
      return pendingDeliveryReviewSourceQueue;
    }

    const completedIds = new Set(completedQueuedReviewIds);
    return pendingDeliveryReviewSourceQueue.filter((item: any, index: number) => {
      const recordId = getReviewRecordId(item, `delivery-review-${index}`);
      return !completedIds.has(recordId);
    });
  }, [completedQueuedReviewIds, pendingDeliveryReviewSourceQueue]);
  const currentDeliveryReviewOrder =
    pendingDeliveryReviewQueue[0] || connectedTransxOrder || transxOrderDetails || orderDetailsData;
  const hasDeliveryReviewTarget = deliveryReviewCandidates.some((item) =>
    hasReviewTargetForStep(normalizeDeliveryReviewRecord(item), 'delivery')
  );
  const hasBuyerReviewTarget = hasReviewTargetForStep(
    primaryBuyerReviewOrder,
    'buyer'
  );
  const hasPpdReviewTarget = hasReviewTargetForStep(
    primaryPpdReviewOrder,
    'ppd'
  );
  const orderFlow = isBspgReviewFlow ? 'BSPG' : hasPpdReviewTarget ? 'BSP' : 'BSG';
  const steps = useMemo<ReviewStep[]>(() => {
    const nextSteps: ReviewStep[] = [];

    if (hasDeliveryReviewTarget && (isBspgReviewFlow || !hasPpdReviewTarget)) {
      nextSteps.push('delivery');
    }

    if (hasBuyerReviewTarget) {
      nextSteps.push('buyer');
    }

    if (hasPpdReviewTarget) {
      nextSteps.push('ppd');
    }

    if (nextSteps.length === 0 && hasDeliveryReviewTarget) {
      nextSteps.push('delivery');
    }

    return nextSteps.length > 0 ? nextSteps : ['buyer'];
  }, [
    hasBuyerReviewTarget,
    hasDeliveryReviewTarget,
    hasPpdReviewTarget,
    isBspgReviewFlow,
  ]);
  const currentStepIndex = steps.indexOf(reviewStep);
  const buyerReviewAlreadySubmitted =
    !hasBuyerReviewTarget ||
    isReviewSubmittedForStep(primaryBuyerReviewOrder, 'buyer');
  const deliveryReviewAlreadySubmitted =
    !hasDeliveryReviewTarget || pendingDeliveryReviewQueue.length === 0;
  const ppdReviewAlreadySubmitted =
    !hasPpdReviewTarget ||
    isReviewSubmittedForStep(primaryPpdReviewOrder, 'ppd');
  const effectiveSubmittedSteps: Record<ReviewStep, boolean> = {
    buyer: submittedSteps.buyer || buyerReviewAlreadySubmitted,
    delivery: submittedSteps.delivery || deliveryReviewAlreadySubmitted,
    ppd: submittedSteps.ppd || ppdReviewAlreadySubmitted,
  };
  const isReviewSubmitted =
    steps.length > 0 && steps.every((step) => effectiveSubmittedSteps[step]);

  const getStepTarget = (step: ReviewStep): ReviewTarget => {
    if (step === 'buyer') return 'Buyer';
    if (step === 'ppd') return 'Ppd';
    return 'Transx';
  };

  const getStepOrder = (step: ReviewStep) => {
    if (step === 'buyer') {
      return primaryBuyerReviewOrder || null;
    }

    if (step === 'ppd') {
      return primaryPpdReviewOrder || connectedOrder || orderDetailsData || null;
    }

    return currentDeliveryReviewOrder || transxOrderDetails || orderDetailsData || null;
  };

  const getStepOrderId = (step: ReviewStep) => {
    const stepOrder = getStepOrder(step);

    if (step === 'buyer') {
      return (
        primaryBuyerReviewOrder?.id ||
        primaryBuyerReviewOrder?.orderId ||
        primaryBuyerReviewOrder?.poId ||
        resolvedOrderId
      );
    }

    return (
      stepOrder?.id ||
      stepOrder?.orderId ||
      stepOrder?.poId ||
      stepOrder?.ppdPo?.poId ||
      resolvedOrderId
    );
  };

  const getLegacyTargetCandidates = (role: string) => {
    if (role === 'Buyer') return ['Buyer', 'BUYER'];
    if (role === 'Ppd') return ['PPD', 'Ppd'];
    if (role === 'Transx') return ['Transx', 'TRANSX'];
    return [role];
  };

  const isSchemaMismatchError = (error: any) => {
    const gqlErrors = [
      ...(error?.graphQLErrors || []),
      ...(error?.networkError?.result?.errors || []),
    ];
    if (
      gqlErrors.some((e: any) =>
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
        (msg.includes('AddReviewInput') ||
          msg.includes('listRatingQuestionsByRole') ||
          msg.includes('addReview')))
    );
  };

  const getRevieweeId = (step: ReviewStep): string => {
    const stepOrder = getStepOrder(step);

    if (step === 'buyer') {
      return getBuyerRevieweeId(stepOrder) || getBuyerRevieweeId(orderDetailsData) || '';
    }

    if (step === 'ppd') {
      return getPpdRevieweeId(stepOrder) || getPpdRevieweeId(primaryPpdReviewOrder) || '';
    }

    return getTransxRevieweeId(stepOrder) || getTransxRevieweeId(transxOrderDetails) || '';
  };

  const getStepReviewType = (step: ReviewStep): ReviewType => {
    if (step === 'buyer') return 'Product';
    if (step === 'ppd') return 'Order';
    return 'Delivery';
  };

  const resetStepDraft = (step: ReviewStep) => {
    setRatingsByStep((prev) => ({
      ...prev,
      [step]: { ...EMPTY_RATING },
    }));
    setUploadedFilesByStep((prev) => ({
      ...prev,
      [step]: [],
    }));
  };

  const getCompanyMeta = (step: ReviewStep) => {
    const buyerOrder = primaryBuyerReviewOrder || orderDetailsData || {};
    const ppdOrder = primaryPpdReviewOrder || connectedOrder || orderDetailsData || {};
    const deliveryOrder =
      currentDeliveryReviewOrder || connectedTransxOrder || transxOrderDetails || {};
    const buyerEntity = buyerOrder?.buyer || orderDetailsData?.buyer || {};
    const ppdEntity = ppdOrder?.ppd || ppdOrder?.ppdr || orderDetailsData?.ppd || orderDetailsData?.ppdr || {};
    const parsedBuyerRating = Number(
      buyerOrder?.averageRating ??
      buyerEntity?.averageRating ??
      NaN
    );
    const parsedPpdRating = Number(
      ppdOrder?.averageRating ??
      ppdEntity?.averageRating ??
      NaN
    );
    const parsedDeliveryRating = Number(
      deliveryOrder?.averageRating ??
      connectedTransxOrder?.averageRating ??
      transxOrderDetails?.averageRating ??
      NaN
    );

    if (step === 'buyer') {
      return {
        name:
          buyerCompanyName ||
          buyerEntity?.businessName ||
          buyerEntity?.fullName ||
          buyerEntity?.name ||
          'Buyer Company Pvt. LTD',
        address:
          buyerCompanyAddress ||
          formatAddressValue(
            buyerEntity?.address ||
            buyerOrder?.deliveryAddress ||
            orderDetailsData?.deliveryAddress
          ) ||
          'N/A',
        image: buyerCompanyImage || buyerEntity?.image,
        averageRating: Number.isFinite(parsedBuyerRating)
          ? Math.max(0, Math.min(5, parsedBuyerRating))
          : null,
      };
    }

    if (step === 'ppd') {
      return {
        name:
          ppdEntity?.businessName ||
          ppdOrder?.businessName ||
          'PPD',
        address:
          formatAddressValue(
            ppdEntity?.address ||
            ppdOrder?.pickupAddress ||
            ppdOrder?.deliveryAddress ||
            ppdOrder?.address
          ) || 'N/A',
        image: ppdEntity?.image,
        averageRating: Number.isFinite(parsedPpdRating)
          ? Math.max(0, Math.min(5, parsedPpdRating))
          : null,
      };
    }

    const resolvedDeliveryAddress = formatAddressValue(
      deliveryOrder?.pickupAddress ||
      deliveryOrder?.deliveryAddress ||
      connectedTransxOrder?.pickupAddress ||
      connectedTransxOrder?.deliveryAddress ||
      transxOrderDetails?.pickupAddress ||
      orderDetailsData?.pickupAddress
    );

    return {
      name:
        deliveryOrder?.transx?.businessName ||
        connectedTransxOrder?.transx?.businessName ||
        transxOrderDetails?.transx?.businessName ||
        deliveryCompanyName ||
        'Transport Company',
      address:
        (resolvedDeliveryAddress !== 'N/A'
          ? resolvedDeliveryAddress
          : deliveryCompanyAddress) ||
        'N/A',
      image:
        deliveryOrder?.transx?.image ||
        connectedTransxOrder?.transx?.image ||
        deliveryCompanyImage,
      averageRating: Number.isFinite(parsedDeliveryRating)
        ? Math.max(0, Math.min(5, parsedDeliveryRating))
        : null,
    };
  };

  const getSubmittedDetails = (step: ReviewStep) => {
    const buyerOrder = primaryBuyerReviewOrder || orderDetailsData || {};
    const ppdOrder = primaryPpdReviewOrder || connectedOrder || orderDetailsData || {};
    const ppdEntity = ppdOrder?.ppd || ppdOrder?.ppdr || orderDetailsData?.ppd || {};
    const deliveryOrder =
      currentDeliveryReviewOrder || transxOrderDetails || orderDetailsData || {};
    const poIdValue = deliveryOrder?.id || transxOrderDetails?.id || orderDetailsData?.id || 'N/A';
    const pickupDateValue = formatDateValue(
      deliveryOrder?.pickupDate || transxOrderDetails?.pickupDate || orderDetailsData?.pickupDate
    );
    const deliveryDateValue = formatDateValue(
      deliveryOrder?.expectedDeliveryDate ||
      transxOrderDetails?.expectedDeliveryDate ||
      orderDetailsData?.deliveryDate ||
      orderDetailsData?.expectedDeliveryDate
    );

    if (step === 'buyer') {
      return {
        left: [
          { label: 'RFQ ID', value: orderDetailsData?.rfqId || orderDetailsData?.id || 'N/A' },
          { label: 'RFQ Raised Date', value: formatDateValue(orderDetailsData?.createdAt) },
          { label: 'Expected Delivery Date', value: deliveryDateValue },
        ],
        right: [
          { label: 'Qty for quote', value: orderDetailsData?.quantity || 'N/A' },
          {
            label: 'Integrity Tracker Required',
            value: orderDetailsData?.integrityTracker ? 'Yes' : 'No',
          },
          {
            label: 'Expected Price ($)',
            value: orderDetailsData?.expectedPrice || buyerOrder?.expectedPrice || 'N/A',
          },
        ],
      };
    }

    if (step === 'ppd') {
      return {
        left: [
          {
            label: 'PO ID',
            value: ppdOrder?.id || ppdOrder?.poId || ppdOrder?.ppdPo?.poId || 'N/A',
          },
          {
            label: 'RFQ ID',
            value: ppdOrder?.ppdPo?.rfqId || ppdOrder?.rfqId || 'N/A',
          },
          {
            label: 'Expected Delivery Date',
            value: formatDateValue(
              ppdOrder?.expectedDeliveryDate ||
              ppdOrder?.deliveryDate ||
              orderDetailsData?.expectedDeliveryDate
            ),
          },
        ],
        right: [
          {
            label: 'Quotation ID',
            value: ppdOrder?.ppdPo?.quoteId || 'N/A',
          },
          {
            label: 'Contact Number',
            value: ppdEntity?.phone || 'N/A',
          },
          {
            label: 'Pickup Date',
            value: formatDateValue(
              ppdOrder?.pickupDate || ppdOrder?.ppdPo?.date || orderDetailsData?.pickupDate
            ),
          },
        ],
      };
    }

    return {
      left: [
        { label: 'PO ID', value: poIdValue },
        { label: 'Expected Pickup Date', value: pickupDateValue },
        { label: 'Expected Delivery Date', value: deliveryDateValue },
      ],
      right: [
        {
          label: 'Assigned Driver',
          value:
            deliveryOrder?.assignedDriver ||
            transxOrderDetails?.assignedDriver ||
            orderDetailsData?.ppd?.registeredBusinessName ||
            orderDetailsData?.ppd?.businessName ||
            'N/A',
        },
        {
          label: 'Contact Number',
          value:
            deliveryOrder?.assignedDriverContactNumber ||
            transxOrderDetails?.assignedDriverContactNumber ||
            orderDetailsData?.ppd?.phone ||
            'N/A',
        },
        {
          label: 'Vehicle',
          value: deliveryOrder?.assignedVehicleNo || transxOrderDetails?.assignedVehicleNo || 'N/A',
        },
      ],
    };
  };

  useEffect(() => {
    if (isReviewSubmitted) return;
    const nextPendingStep = steps.find((step) => !effectiveSubmittedSteps[step]);
    if (nextPendingStep && nextPendingStep !== reviewStep) {
      setReviewStep(nextPendingStep);
    }
  }, [effectiveSubmittedSteps, isReviewSubmitted, reviewStep, steps]);

  useEffect(() => {
    if (isReviewSubmitted) return;
    const loadQuestionsForStep = async () => {
      const target = getStepTarget(reviewStep);
      const cacheKey = `${orderFlow}:${target}`;
      const cachedQuestions = questionCacheRef.current[cacheKey];
      if (cachedQuestions) {
        setQuestionsByStep((prev) => ({ ...prev, [reviewStep]: cachedQuestions }));
        return;
      }
      setIsLoadingQuestions(true);
      try {
        if (isNewReviewApiSupported) {
          try {
            const { data } = await listRatingQuestionsByRole({
              variables: {
                input: {
                  fromRole: 'Seller',
                  toRole: target,
                  orderFlow,
                },
              },
              fetchPolicy: 'network-only',
            });

            if (data?.listRatingQuestionsByRole?.success) {
              const items = (data?.listRatingQuestionsByRole?.items || [])
                .filter((item: Question) => item?.isActive !== false)
                .sort((a: Question, b: Question) => (a?.sequence || 0) - (b?.sequence || 0));
              questionCacheRef.current[cacheKey] = items;
              setQuestionsByStep((prev) => ({ ...prev, [reviewStep]: items }));
              return;
            }
          } catch (error: any) {
            if (isSchemaMismatchError(error)) {
              setIsNewReviewApiSupported(false);
            }
          }
        }

        const candidates = legacyTargetByRoleRef.current[target]
          ? [legacyTargetByRoleRef.current[target]]
          : getLegacyTargetCandidates(target);
        for (const candidate of candidates) {
          try {
            const { data } = await getFeedbackQuestions({
              variables: { target: candidate },
              fetchPolicy: 'network-only',
            });
            if (data?.getFeedbackQuestions?.success) {
              legacyTargetByRoleRef.current[target] = candidate;
              const items = (data?.getFeedbackQuestions?.items || []).filter(
                (item: Question) => item?.isActive !== false
              );
              questionCacheRef.current[cacheKey] = items;
              setQuestionsByStep((prev) => ({ ...prev, [reviewStep]: items }));
              return;
            }
          } catch {
            // try next candidate
          }
        }
        setQuestionsByStep((prev) => ({ ...prev, [reviewStep]: [] }));
      } finally {
        setIsLoadingQuestions(false);
      }
    };

    loadQuestionsForStep();
  }, [
    reviewStep,
    orderFlow,
    isNewReviewApiSupported,
    listRatingQuestionsByRole,
    getFeedbackQuestions,
    isReviewSubmitted,
  ]);

  const handleStarClick = (
    category: keyof Omit<RatingData, 'comments'>,
    value: number,
    step: ReviewStep
  ) => {
    if (isReviewSubmitted) return;
    setRatingsByStep((prev) => ({
      ...prev,
      [step]: {
        ...prev[step],
        [category]: value,
      },
    }));
  };

  const handleCommentChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    step: ReviewStep
  ) => {
    setRatingsByStep((prev) => ({
      ...prev,
      [step]: {
        ...prev[step],
        comments: e.target.value,
      },
    }));
  };

  const submitReviewStep = async (step: ReviewStep) => {
    const stepOrderId = getStepOrderId(step);
    if (!stepOrderId) {
      toast.error('Order ID is missing.');
      return false;
    }

    try {
      const target = getStepTarget(step);
      const reviewType = getStepReviewType(step);
      const revieweeId = getRevieweeId(step);
      if (!revieweeId) {
        return true;
      }

      const ratings = ratingsByStep[step];
      const stepQuestions = questionsByStep[step] || [];
      const questionRatings = STEP_CATEGORY_ORDER.map((category, idx) => ({
        questionId: stepQuestions[idx]?.id,
        rating: ratings[category],
      })).filter((item) => item.questionId && item.rating > 0);

      const input = {
        reviewMedia:
          uploadedFilesByStep[step] && uploadedFilesByStep[step].length > 0
            ? uploadedFilesByStep[step].map((file) => ({
              fileType: file.type,
              fileUrl: file.url,
            }))
            : null,
        comment: ratings.comments?.trim() ? ratings.comments.trim() : null,
        orderId: stepOrderId,
        questionRatings,
        reviewType: reviewType === 'Order' ? 'Product' : reviewType,
        revieweeId,
        target: target === 'Ppd' ? 'PPD' : target,
      };

      const { data } = await addReview({ variables: { input } });
      const success = !!data?.addReview?.success;
      const message = data?.addReview?.message || '';

      if (!success && isAlreadyReviewedError(message)) {
        return true;
      }

      if (!success) {
        toast.error(message || 'Failed to submit review.');
        return false;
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

  const getPendingQueueLength = (step: ReviewStep) => {
    if (step === 'delivery') {
      return pendingDeliveryReviewQueue.length;
    }

    return 0;
  };

  const markQueuedStepComplete = (_step: QueuedReviewStep) => {
    const currentOrder = currentDeliveryReviewOrder;
    const currentRecordId = getReviewRecordId(currentOrder);

    if (!currentRecordId) {
      return;
    }

    setCompletedQueuedReviewIds((prev) => {
      if (prev.includes(currentRecordId)) {
        return prev;
      }

      return [...prev, currentRecordId];
    });
  };

  const handlePrimaryAction = async () => {
    if (isReviewSubmitted) return;

    if (effectiveSubmittedSteps[reviewStep]) {
      const nextPendingStep = steps.find(
        (step, index) => index > currentStepIndex && !effectiveSubmittedSteps[step]
      );
      if (nextPendingStep) {
        setReviewStep(nextPendingStep);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await submitReviewStep(reviewStep);
      if (!saved) return;

      const pendingQueueLength = getPendingQueueLength(reviewStep);
      if (reviewStep === 'delivery' && pendingQueueLength > 1) {
        markQueuedStepComplete(reviewStep);
        resetStepDraft(reviewStep);
        return;
      }

      const nextSubmittedSteps = {
        ...submittedSteps,
        [reviewStep]: true,
      };
      setSubmittedSteps(nextSubmittedSteps);

      const nextPendingStep = steps.find(
        (step, index) =>
          index > currentStepIndex &&
          !(nextSubmittedSteps[step] || effectiveSubmittedSteps[step])
      );

      if (nextPendingStep) {
        setReviewStep(nextPendingStep);
        return;
      }

      if (!onSuccess) {
        await refetchConnectedOrders?.();
      }
      toast.success('Review submitted successfully!');
      onSuccess?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024;
    const maxFiles = 5;

    if (file.size === 0) {
      toast.error('The selected file is empty. Please upload a valid file.');
      e.target.value = '';
      return;
    }
    if (file.size > maxFileSize) {
      toast.error('File exceeds the 10 MB size limit. Please upload a smaller file.');
      e.target.value = '';
      return;
    }
    if (!allowedTypes.includes(file.type)) {
      toast.error('Unsupported file type. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.');
      e.target.value = '';
      return;
    }
    const currentFiles = uploadedFilesByStep[reviewStep] || [];
    if (currentFiles.length >= maxFiles) {
      toast.error('You can upload a maximum of 5 files.');
      e.target.value = '';
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      const fileExt = file.name.split('.').pop();
      const result: any = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
        file,
        { contentType: file.type }
      );
      const url = await Storage.get(result.key, { level: 'public' });
      const cleanUrl = url.split('?')[0];
      const mediaFile: MediaFile = {
        id: result.key,
        name: result.key,
        type: file.type.split('/')[0],
        url: cleanUrl,
      };
      setUploadedFilesByStep((prev) => ({
        ...prev,
        [reviewStep]: [...(prev[reviewStep] || []), mediaFile].slice(0, 5),
      }));
      toast.success('Successfully uploaded');
    } catch {
      toast.error('File upload failed. Please try again.');
    } finally {
      toast.dismiss(toastId);
      e.target.value = '';
    }
  };

  const handleRemoveFile = (step: ReviewStep, fileId: string) => {
    setUploadedFilesByStep((prev) => ({
      ...prev,
      [step]: (prev[step] || []).filter((file) => file.id !== fileId),
    }));
  };

  const currentCompany = getCompanyMeta(reviewStep);

  const StarRating = ({
    category,
    value,
    step,
  }: {
    category: keyof Omit<RatingData, 'comments'>;
    value: number;
    step: ReviewStep;
  }) => {
    return (
      <div className={styles.starRating}>
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`bi ${star <= value ? 'bi-star-fill' : 'bi-star'}`}
            onClick={() => handleStarClick(category, star, step)}
            style={{
              color: star <= value ? '#E4A11B' : '#d1d5db',
              fontSize: '20px',
              cursor: isReviewSubmitted ? 'default' : 'pointer',
              marginRight: '4px',
              transition: 'color 0.2s ease',
            }}
          />
        ))}
      </div>
    );
  };

  const currentRatings = ratingsByStep[reviewStep];
  const stepQuestions = questionsByStep[reviewStep] || [];
  const fallbackQuestions = DEFAULT_QUESTIONS[reviewStep];
  const currentStepFiles = uploadedFilesByStep[reviewStep] || [];
  const hasPendingItemsInCurrentStep =
    reviewStep === 'delivery' && pendingDeliveryReviewQueue.length > 1;
  const hasPendingStepAfterCurrent =
    hasPendingItemsInCurrentStep ||
    steps.some(
      (step, index) => index > currentStepIndex && !effectiveSubmittedSteps[step]
    );
  const submittedDisplaySteps = useMemo(() => {
    const hasTransxDetailsCard =
      !!transxOrderDetails ||
      (Array.isArray(orderDetailsData?.transxOrderDetails) &&
        orderDetailsData.transxOrderDetails.length > 0);
    const unique: ReviewStep[] = [];
    steps.forEach((step) => {
      // Transx/delivery details are already shown in the shipment details card above.
      if (hasTransxDetailsCard && step === 'delivery') return;
      const target = getStepTarget(step);
      if (!unique.some((existing) => getStepTarget(existing) === target)) {
        unique.push(step);
      }
    });
    return unique;
  }, [steps, transxOrderDetails, orderDetailsData?.transxOrderDetails]);

  if (isReviewSubmitted) {
    return (
      <>
        {submittedDisplaySteps.map((step) => {
          const company = getCompanyMeta(step);
          const details = getSubmittedDetails(step);
          return (
            <div className={styles.ratingSection} key={`submitted-${step}`}>
              <div className={styles.companyHeader}>
                <div className={styles.companyInfo}>
                  <div className={styles.companyLogo}>
                    {company.image ? (
                      <img src={company.image} alt={company.name} />
                    ) : (
                      <span className={styles.companyLogoFallback}>WTX</span>
                    )}
                  </div>
                  <div className={styles.companyText}>
                    <div className={styles.submittedTitleRow}>
                      <div className={styles.submittedCompanyName}>{company.name}</div>
                      <div className={styles.submittedRatingStars}>
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={`submitted-star-${step}-${i}`}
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
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    <div className={styles.submittedCompanyAddress}>{company.address}</div>
                  </div>
                </div>
                <div className={styles.ratingButtons}>
                  <button className={styles.noThanksButton} disabled>
                    Feedback Submitted
                  </button>
                </div>
              </div>
              <div className={styles.submittedDetails}>
                <div className={styles.submittedDetailsColumn}>
                  {details.left.map((item) => (
                    <div className={styles.submittedDetailRow} key={`${step}-${item.label}`}>
                      <span className={styles.submittedDetailLabel}>{item.label}</span>
                      <span className={styles.submittedDetailValue}>{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className={styles.submittedDetailsColumn}>
                  {details.right.map((item) => (
                    <div className={styles.submittedDetailRow} key={`${step}-${item.label}`}>
                      <span className={styles.submittedDetailLabel}>{item.label}</span>
                      <span className={styles.submittedDetailValue}>{item.value}</span>
                    </div>
                  ))}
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
            {currentCompany.image ? (
              <img src={currentCompany.image} alt={currentCompany.name} />
            ) : (
              <span className={styles.companyLogoFallback}>WTX</span>
            )}
          </div>
          <div className={styles.companyText}>
            <div className={styles.companyName}>{currentCompany.name}</div>
            <div className={styles.companyAddress}>{currentCompany.address}</div>
          </div>
        </div>
        <div className={styles.ratingButtons}>
          <button
            className={styles.giveRatingButton}
            onClick={isReviewSubmitted ? undefined : handlePrimaryAction}
            disabled={isSubmitting || isReviewSubmitted}
          >
            {hasPendingStepAfterCurrent ? 'Next' : 'Submit'}
          </button>
        </div>
      </div>
      <>
        <div className={styles.ratingHeader}>
          <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
        </div>

        <div className={styles.ratingQuestions}>
          <div className={styles.ratingColumn}>
            {[0, 1].map((slotIndex) => {
              const category = STEP_CATEGORY_ORDER[slotIndex];
              const questionText = stepQuestions[slotIndex]?.question || fallbackQuestions[slotIndex];
              return (
                <div className={styles.ratingQuestion} key={`${reviewStep}-left-${slotIndex}`}>
                  <p className={styles.ratingQuestionText}>{questionText}</p>
                  <StarRating category={category} value={currentRatings[category]} step={reviewStep} />
                </div>
              );
            })}
          </div>
          <div className={styles.ratingColumn}>
            {[2, 3].map((slotIndex) => {
              const category = STEP_CATEGORY_ORDER[slotIndex];
              const questionText = stepQuestions[slotIndex]?.question || fallbackQuestions[slotIndex];
              return (
                <div className={styles.ratingQuestion} key={`${reviewStep}-right-${slotIndex}`}>
                  <p className={styles.ratingQuestionText}>{questionText}</p>
                  <StarRating category={category} value={currentRatings[category]} step={reviewStep} />
                </div>
              );
            })}
          </div>
        </div>
        {isLoadingQuestions && (
          <div className={styles.uploadNote} style={{ marginTop: '-8px', marginBottom: '8px' }}>
            Loading questions...
          </div>
        )}

        <div className={styles.ratingComments}>
          <textarea
            className={styles.commentsTextarea}
            placeholder="Type your Comments (optional)"
            value={currentRatings.comments}
            onChange={(e) => handleCommentChange(e, reviewStep)}
            rows={4}
            readOnly={false}
          />
        </div>

        <div className={styles.uploadRow}>
          <input
            ref={fileInputRef}
            type="file"
            className={styles.hiddenInput}
            onChange={handleFileUpload}
            accept="image/jpeg,image/jpg,image/png,application/pdf,video/mp4"
            disabled={currentStepFiles.length >= 5}
          />
          <button
            type="button"
            className={styles.uploadButton}
            onClick={() => fileInputRef.current?.click()}
            disabled={currentStepFiles.length >= 5}
          >
            <i className="bi bi-cloud-upload" style={{ marginRight: '8px' }}></i>
            Upload Media
          </button>
          <span className={styles.uploadNote}>
            Attach any supporting document (optional) Note your can upload maximum 5 document
          </span>
        </div>
        {currentStepFiles.length > 0 && (
          <div className={styles.uploadedFiles}>
            {currentStepFiles.map((file, index) => (
              <span key={`${file.name}-${index}`} className={styles.uploadedFileName}>
                {file.name}
                <button
                  type="button"
                  onClick={() => handleRemoveFile(reviewStep, file.id)}
                  style={{
                    marginLeft: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#6b7280',
                    cursor: 'pointer',
                    padding: 0,
                    lineHeight: 1,
                  }}
                  aria-label={`Remove ${file.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </>
    </div>
  );
}
