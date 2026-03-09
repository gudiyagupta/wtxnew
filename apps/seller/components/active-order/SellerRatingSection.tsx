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
  LEGACY_ADD_ORDER_REVIEW,
  GET_REVIEW,
} from 'apps/seller/graphql/queries/new-rfq';

interface RatingData {
  responsive: number;
  productAsDescribed: number;
  priceFair: number;
  packagingProper: number;
  comments: string;
}

type ReviewStep = 'buyer' | 'delivery' | 'ppdToPpd' | 'ppdToBuyer';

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

interface ReviewQuestionRating {
  questionId?: string;
  rating?: number;
  question?: {
    id?: string;
    question?: string;
  };
}

interface ReviewData {
  id?: string;
  target?: string | null;
  revieweeId?: string | null;
  comment?: string | null;
  media?: Array<{
    id?: string;
    name?: string;
    type?: string;
    url?: string;
  }> | null;
  questionRatings?: ReviewQuestionRating[] | null;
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
  ppdToPpd: [
    'Was handover to PPD smooth?',
    'Was PPD communication clear?',
    'Were handling and process proper?',
    'Was PPD service satisfactory?',
  ],
  ppdToBuyer: [
    'Was final handover process smooth?',
    'Was buyer delivery communication clear?',
    'Were shipment conditions maintained?',
    'Was end-to-end delivery satisfactory?',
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
}: SellerRatingSectionProps) {
  const resolvedOrderId = orderId || transxOrderDetails?.id || orderDetailsData?.id || '';
  const submittedOrderIds = useMemo(
    () =>
      Array.from(
        new Set(
          [orderId, transxOrderDetails?.id, orderDetailsData?.id]
            .map((id) => String(id || '').trim())
            .filter(Boolean)
        )
      ),
    [orderId, transxOrderDetails?.id, orderDetailsData?.id]
  );
  const reviewSubmittedStorageKeys = useMemo(
    () => submittedOrderIds.map((id) => `seller-review-submitted:${id}`),
    [submittedOrderIds]
  );
  const reviewSubmittedStorageKey = reviewSubmittedStorageKeys[0] || '';
  const reviewStateStorageKey = resolvedOrderId ? `seller-review-state:${resolvedOrderId}` : '';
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
  const isBspgFlow =
    flowSignal.includes('BSPG') ||
    flowSignal.includes('BSGP') ||
    flowSignal.includes('FINAL PICKUP FROM PPD') ||
    flowSignal.includes('BUYER > GOX');
  const orderFlow = isBspgFlow ? 'BSPG' : 'BSG';

  const steps = useMemo<ReviewStep[]>(
    () => (isBspgFlow ? ['buyer', 'delivery', 'ppdToPpd', 'ppdToBuyer'] : ['buyer', 'delivery']),
    [isBspgFlow]
  );
  const [reviewStep, setReviewStep] = useState<ReviewStep>('buyer');
  const [ratingsByStep, setRatingsByStep] = useState<Record<ReviewStep, RatingData>>({
    buyer: { ...EMPTY_RATING },
    delivery: { ...EMPTY_RATING },
    ppdToPpd: { ...EMPTY_RATING },
    ppdToBuyer: { ...EMPTY_RATING },
  });
  const [uploadedFilesByStep, setUploadedFilesByStep] = useState<Record<ReviewStep, MediaFile[]>>({
    buyer: [],
    delivery: [],
    ppdToPpd: [],
    ppdToBuyer: [],
  });
  const [questionsByStep, setQuestionsByStep] = useState<Record<ReviewStep, Question[]>>({
    buyer: [],
    delivery: [],
    ppdToPpd: [],
    ppdToBuyer: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isReviewSubmitted, setIsReviewSubmitted] = useState<boolean>(false);
  const [isNewReviewApiSupported, setIsNewReviewApiSupported] = useState(
    process.env.NEXT_PUBLIC_ENABLE_NEW_REVIEW_API === 'true'
  );
  const legacyTargetByRoleRef = useRef<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasFetchedSubmittedReviewsRef = useRef(false);

  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [getFeedbackQuestions] = useLazyQuery(LEGACY_GET_FEEDBACK_QUESTIONS);
  const [addReview] = useMutation(ADD_REVIEW);
  const [addOrderReview] = useMutation(LEGACY_ADD_ORDER_REVIEW);
  const [getReviewById] = useLazyQuery(GET_REVIEW);
  const isAlreadyReviewedError = (message?: string) =>
    String(message || '')
      .toLowerCase()
      .includes('already submitted a review');

  const currentStepIndex = steps.indexOf(reviewStep);
  const isFinalStep = currentStepIndex === steps.length - 1;

  const getStepTarget = (step: ReviewStep): 'Buyer' | 'Transx' | 'Ppd' => {
    if (step === 'buyer') return 'Buyer';
    if (step === 'delivery') return 'Transx';
    return 'Ppd';
  };

  const getLegacyTargetCandidates = (role: string) => {
    if (role === 'Ppd') return ['PPD', 'Ppd'];
    if (role === 'Buyer') return ['Buyer', 'BUYER'];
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
    if (step === 'buyer') {
      return (
        orderDetailsData?.buyer?.id ||
        orderDetailsData?.buyerId ||
        transxOrderDetails?.buyerId ||
        ''
      );
    }

    if (step === 'delivery') {
      return (
        transxOrderDetails?.transx?.id ||
        transxOrderDetails?.transxId ||
        orderDetailsData?.transx?.id ||
        orderDetailsData?.transxId ||
        ''
      );
    }

    return (
      orderDetailsData?.ppd?.id ||
      orderDetailsData?.ppdId ||
      transxOrderDetails?.ppd?.id ||
      transxOrderDetails?.ppdId ||
      ''
    );
  };

  const getStepReviewType = (step: ReviewStep): 'Product' | 'Delivery' => {
    if (step === 'buyer') return 'Product';
    return 'Delivery';
  };

  const getCompanyMeta = (step: ReviewStep) => {
    const ppdCompanyName =
      orderDetailsData?.ppd?.registeredBusinessName ||
      orderDetailsData?.ppd?.businessName ||
      'PPD';
    const ppdCompanyAddress = buyerCompanyAddress || 'N/A';

    if (step === 'buyer') {
      return {
        name: buyerCompanyName || 'Buyer Company Pvt. LTD',
        address: buyerCompanyAddress || 'N/A',
        image: buyerCompanyImage,
      };
    }
    if (step === 'delivery') {
      return {
        name: deliveryCompanyName || 'Transport Company',
        address: deliveryCompanyAddress || 'N/A',
        image: deliveryCompanyImage,
      };
    }
    return {
      name: ppdCompanyName,
      address: ppdCompanyAddress,
      image: deliveryCompanyImage,
    };
  };

  const getSubmittedDetails = (step: ReviewStep) => {
    const poIdValue = transxOrderDetails?.id || orderDetailsData?.id || 'N/A';
    const pickupDateValue = formatDateValue(
      transxOrderDetails?.pickupDate || orderDetailsData?.pickupDate
    );
    const deliveryDateValue = formatDateValue(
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
          { label: 'Expected Price ($)', value: orderDetailsData?.expectedPrice || 'N/A' },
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
            transxOrderDetails?.assignedDriver ||
            orderDetailsData?.ppd?.registeredBusinessName ||
            orderDetailsData?.ppd?.businessName ||
            'N/A',
        },
        {
          label: 'Contact Number',
          value:
            transxOrderDetails?.assignedDriverContactNumber ||
            orderDetailsData?.ppd?.phone ||
            'N/A',
        },
        {
          label: 'Vehicle',
          value: transxOrderDetails?.assignedVehicleNo || 'N/A',
        },
      ],
    };
  };

  const hydrateStepFromReviewData = (step: ReviewStep, data?: ReviewData | null) => {
    if (!data) return;
    const stepQuestions = questionsByStep[step] || [];
    const ratingsMap: Record<string, number> = {};
    (data.questionRatings || []).forEach((item) => {
      if (item?.questionId) ratingsMap[item.questionId] = Number(item?.rating || 0);
    });
    const fallbackRatings = (data.questionRatings || []).map((item) => Number(item?.rating || 0));

    const nextStepRatings: RatingData = {
      ...EMPTY_RATING,
      comments: data.comment || '',
      responsive:
        stepQuestions[0]?.id && ratingsMap[stepQuestions[0].id] !== undefined
          ? ratingsMap[stepQuestions[0].id]
          : fallbackRatings[0] || 0,
      productAsDescribed:
        stepQuestions[1]?.id && ratingsMap[stepQuestions[1].id] !== undefined
          ? ratingsMap[stepQuestions[1].id]
          : fallbackRatings[1] || 0,
      priceFair:
        stepQuestions[2]?.id && ratingsMap[stepQuestions[2].id] !== undefined
          ? ratingsMap[stepQuestions[2].id]
          : fallbackRatings[2] || 0,
      packagingProper:
        stepQuestions[3]?.id && ratingsMap[stepQuestions[3].id] !== undefined
          ? ratingsMap[stepQuestions[3].id]
          : fallbackRatings[3] || 0,
    };

    setRatingsByStep((prev) => ({ ...prev, [step]: nextStepRatings }));
    setUploadedFilesByStep((prev) => ({
      ...prev,
      [step]: (data.media || [])
        .filter((m) => m?.url)
        .map((m) => ({
          id: m?.id || m?.name || m?.url || '',
          name: m?.name || m?.id || 'file',
          type: m?.type || 'file',
          url: m?.url || '',
        })),
    }));
  };

  const fetchAndHydrateOrderReviews = async () => {
    if (!resolvedOrderId) return;
    try {
      const { data } = await getReviewById({
        variables: {
          input: {
            orderId: resolvedOrderId,
          },
        },
        fetchPolicy: 'network-only',
      });

      if (!data?.getReview?.success) return;

      const rawReviews = data?.getReview?.data;
      const reviews: ReviewData[] = Array.isArray(rawReviews)
        ? rawReviews
        : rawReviews
        ? [rawReviews]
        : [];

      const normalize = (value?: string | null) => String(value || '').toLowerCase();
      const usedIndexes = new Set<number>();

      steps.forEach((step) => {
        const expectedTarget = normalize(getStepTarget(step));
        const expectedRevieweeId = String(getRevieweeId(step) || '');
        const reviewIndex = reviews.findIndex((review, index) => {
          if (usedIndexes.has(index)) return false;
          const sameTarget = normalize(review?.target) === expectedTarget;
          if (!sameTarget) return false;
          if (!expectedRevieweeId) return true;
          return String(review?.revieweeId || '') === expectedRevieweeId;
        });

        if (reviewIndex < 0) return;
        usedIndexes.add(reviewIndex);
        hydrateStepFromReviewData(step, reviews[reviewIndex]);
      });
    } catch (error: any) {
      if (isSchemaMismatchError(error)) {
        setIsNewReviewApiSupported(false);
      }
    }
  };

  useEffect(() => {
    const fromStorage =
      typeof window !== 'undefined' &&
      reviewSubmittedStorageKeys.some((key) => window.localStorage.getItem(key) === '1');
    if (fromStorage) {
      setIsReviewSubmitted(true);
    }
  }, [
    reviewSubmittedStorageKeys,
  ]);

  useEffect(() => {
    if (!isReviewSubmitted || !reviewSubmittedStorageKeys.length || typeof window === 'undefined') return;
    reviewSubmittedStorageKeys.forEach((key) => window.localStorage.setItem(key, '1'));
  }, [isReviewSubmitted, reviewSubmittedStorageKeys]);

  useEffect(() => {
    if (!isReviewSubmitted || !reviewStateStorageKey || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(reviewStateStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.ratingsByStep) {
        setRatingsByStep((prev) => ({ ...prev, ...parsed.ratingsByStep }));
      }
      if (parsed?.uploadedFilesByStep) {
        setUploadedFilesByStep((prev) => ({ ...prev, ...parsed.uploadedFilesByStep }));
      }
    } catch {
      // Ignore invalid cached state.
    }
  }, [isReviewSubmitted, reviewStateStorageKey]);

  useEffect(() => {
    if (!isReviewSubmitted || !resolvedOrderId || hasFetchedSubmittedReviewsRef.current) return;
    hasFetchedSubmittedReviewsRef.current = true;
    fetchAndHydrateOrderReviews();
  }, [isReviewSubmitted, resolvedOrderId]);

  useEffect(() => {
    if (isReviewSubmitted) return;
    const loadQuestionsForStep = async () => {
      const target = getStepTarget(reviewStep);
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

  const handleNext = () => {
    if (isReviewSubmitted) return;
    if (currentStepIndex < steps.length - 1) {
      setReviewStep(steps[currentStepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setReviewStep(steps[currentStepIndex - 1]);
    }
  };

  const handleSubmit = async () => {
    if (isReviewSubmitted) return;
    if (!resolvedOrderId) {
      toast.error('Order ID is missing.');
      return;
    }

    const stepsToSubmit = steps;
    setIsSubmitting(true);
    try {
      for (const step of stepsToSubmit) {
        const target = getStepTarget(step);
        const revieweeId = getRevieweeId(step);
        if (!revieweeId) {
          continue;
        }

        const ratings = ratingsByStep[step];
        const stepQuestions = questionsByStep[step] || [];
        const questionRatings = STEP_CATEGORY_ORDER.map((category, idx) => ({
          questionId: stepQuestions[idx]?.id,
          rating: ratings[category],
        })).filter((item) => item.questionId && item.rating > 0);

        const input = {
          target,
          revieweeId,
          reviewType: getStepReviewType(step),
          questionRatings,
          orderId: resolvedOrderId,
          comment: ratings.comments?.trim() ? ratings.comments.trim() : null,
          media:
            uploadedFilesByStep[step] && uploadedFilesByStep[step].length > 0
              ? uploadedFilesByStep[step]
              : null,
        };
        const legacyInput = {
          ...input,
          target:
            legacyTargetByRoleRef.current[target] || getLegacyTargetCandidates(target)[0],
        };

        let success = false;
        let message = '';
        if (isNewReviewApiSupported) {
          try {
            const { data } = await addReview({ variables: { input } });
            success = !!data?.addReview?.success;
            message = data?.addReview?.message || '';
          } catch (error: any) {
            if (!isSchemaMismatchError(error)) {
              throw error;
            }
            setIsNewReviewApiSupported(false);
            const { data } = await addOrderReview({ variables: { input: legacyInput } });
            success = !!data?.addOrderReview?.success;
            message = data?.addOrderReview?.message || '';
          }
        } else {
          const { data } = await addOrderReview({ variables: { input: legacyInput } });
          success = !!data?.addOrderReview?.success;
          message = data?.addOrderReview?.message || '';
        }

        if (!success && isAlreadyReviewedError(message)) {
          continue;
        }

        if (!success) {
          toast.error(message || 'Failed to submit review.');
          return;
        }

      }

      await fetchAndHydrateOrderReviews();
      setIsReviewSubmitted(true);
      toast.success('Review submitted successfully!');
      if (reviewStateStorageKey && typeof window !== 'undefined') {
        window.localStorage.setItem(
          reviewStateStorageKey,
          JSON.stringify({
            ratingsByStep,
            uploadedFilesByStep,
          })
        );
      }
      onSuccess?.();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to submit review.');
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
                            fill={i < 4 ? '#FFB800' : '#E5E7EB'}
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
                    Feedback Submited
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
          {currentStepIndex > 0 && !isReviewSubmitted && (
            <button className={styles.noThanksButton} onClick={handleBack}>
              Back
            </button>
          )}
          <button
            className={styles.giveRatingButton}
            onClick={isReviewSubmitted ? undefined : isFinalStep ? handleSubmit : handleNext}
            disabled={isSubmitting || isReviewSubmitted}
          >
            {isFinalStep ? 'Submit' : 'Next'}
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
