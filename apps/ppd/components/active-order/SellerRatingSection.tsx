'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useLazyQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import {
  ADD_REVIEW,
  GET_REVIEW,
  LEGACY_ADD_ORDER_REVIEW,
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

interface ReviewResponseQuestionRating {
  questionId?: string;
  rating?: number;
}

interface ReviewResponseData {
  id?: string;
  target?: string;
  revieweeId?: string;
  comment?: string;
  questionRatings?: ReviewResponseQuestionRating[];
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
}: SellerRatingSectionProps) {
  const resolvedOrderId = orderId || orderDetailsData?.id || '';
  const reviewSubmittedStorageKeys = [orderId, orderDetailsData?.id]
    .map((id) => String(id || '').trim())
    .filter(Boolean)
    .map((id) => `ppd-review-submitted:${id}`);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [ratingsByFlow, setRatingsByFlow] = useState<
    Record<ReviewFlowKey, RatingData>
  >(createInitialRatingsState);
  const [questionsByFlow, setQuestionsByFlow] = useState<
    Partial<Record<ReviewFlowKey, RatingQuestion[]>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);
  const [isNewReviewApiSupported, setIsNewReviewApiSupported] = useState(
    process.env.NEXT_PUBLIC_ENABLE_NEW_REVIEW_API === 'true'
  );
  const [filesByFlow, setFilesByFlow] = useState<
    Record<ReviewFlowKey, UploadedMediaFile[]>
  >(createInitialFilesState);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const legacyTargetByRoleRef = useRef<Record<string, string>>({});
  const hasFetchedSubmittedReviewsRef = useRef(false);
  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [getFeedbackQuestions] = useLazyQuery(LEGACY_GET_FEEDBACK_QUESTIONS);
  const [addReview] = useMutation(ADD_REVIEW);
  const [addOrderReview] = useMutation(LEGACY_ADD_ORDER_REVIEW);
  const [getReview] = useLazyQuery(GET_REVIEW);
  const isReviewSubmittedFromServer =
    orderDetailsData?.isReviewAdded === true ||
    (Array.isArray(orderDetailsData?.transxOrderDetails) &&
      orderDetailsData.transxOrderDetails.some(
        (item: any) => item?.isReviewAdded === true
      ));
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
    if (typeof window === 'undefined' || !reviewSubmittedStorageKeys.length) return;
    const submitted = reviewSubmittedStorageKeys.some(
      (key) => window.localStorage.getItem(key) === '1'
    );
    if (submitted || isReviewSubmittedFromServer) {
      setIsReviewSubmitted(true);
    }
  }, [isReviewSubmittedFromServer, reviewSubmittedStorageKeys]);

  useEffect(() => {
    if (
      !isReviewSubmitted ||
      typeof window === 'undefined' ||
      !reviewSubmittedStorageKeys.length
    )
      return;
    reviewSubmittedStorageKeys.forEach((key) => window.localStorage.setItem(key, '1'));
  }, [isReviewSubmitted, reviewSubmittedStorageKeys]);

  useEffect(() => {
    if (!isReviewSubmitted || !resolvedOrderId || hasFetchedSubmittedReviewsRef.current) return;
    hasFetchedSubmittedReviewsRef.current = true;
    fetchAndHydrateOrderReviews();
  }, [isReviewSubmitted, resolvedOrderId]);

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

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const applyFetchedReviewData = (
    flowKey: ReviewFlowKey,
    reviewData?: ReviewResponseData
  ) => {
    if (!reviewData) return;

    const flowQuestions = questionsByFlow[flowKey] || [];
    const ratingMap = new Map<string, number>();

    (reviewData.questionRatings || []).forEach((item) => {
      if (item?.questionId) {
        ratingMap.set(item.questionId, Number(item.rating || 0));
      }
    });

    setRatingsByFlow((prev) => {
      const next = { ...prev };
      const current = { ...next[flowKey] };

      ratingFieldOrder.forEach((field, index) => {
        const questionId = flowQuestions[index]?.id;
        if (questionId && ratingMap.has(questionId)) {
          current[field] = ratingMap.get(questionId) || 0;
        }
      });

      if (typeof reviewData.comment === 'string') {
        current.comments = reviewData.comment;
      }

      next[flowKey] = current;
      return next;
    });

  };

  const getRevieweeByFlow = (): Record<ReviewFlowKey, string> => ({
    ppdBuyer: buyerRevieweeId || '',
    ppdSeller: sellerRevieweeId || '',
    ppdGoxDeliveredToPpd: goxRevieweeId || '',
    ppdGoxDeliveredToBuyer: goxRevieweeId || '',
  });

  const fetchAndHydrateOrderReviews = async () => {
    if (!resolvedOrderId) return;
    try {
      const { data: reviewData } = await getReview({
        variables: {
          input: {
            orderId: resolvedOrderId,
          },
        },
        fetchPolicy: 'network-only',
      });

      if (!reviewData?.getReview?.success) return;

      const rawReviews = reviewData?.getReview?.data;
      const reviews: ReviewResponseData[] = Array.isArray(rawReviews)
        ? rawReviews
        : rawReviews
        ? [rawReviews]
        : [];
      const revieweeByFlow = getRevieweeByFlow();
      const usedIndexes = new Set<number>();
      const normalize = (value?: string) => String(value || '').toLowerCase();

      FLOW_CONFIG.forEach((flow) => {
        const expectedRevieweeId = String(revieweeByFlow[flow.key] || '');
        const expectedTargets = [normalize(flow.target), normalize(flow.legacyTarget)];

        const reviewIndex = reviews.findIndex((item, index) => {
          if (usedIndexes.has(index)) return false;
          const target = normalize(item?.target);
          const targetMatches =
            expectedTargets.includes(target) ||
            (flow.key.startsWith('ppdGox') && (target.includes('gox') || target === 'transx'));
          if (!targetMatches) return false;
          if (!expectedRevieweeId) return true;
          return String(item?.revieweeId || '') === expectedRevieweeId;
        });

        if (reviewIndex < 0) return;
        usedIndexes.add(reviewIndex);
        applyFetchedReviewData(flow.key, reviews[reviewIndex]);
      });
    } catch (error: any) {
      if (isSchemaMismatchError(error)) {
        setIsNewReviewApiSupported(false);
      }
    }
  };

  const handleFinalSubmit = async () => {
    if (isReviewSubmitted) return;

    if (!isBspgFlow) {
      console.log('PPD review submitted:', {
        ratingsByFlow,
        filesByFlow,
      });
      return;
    }

    if (!resolvedOrderId) {
      toast.error('Order ID is required for review submission.');
      return;
    }

    const revieweeByFlow: Record<ReviewFlowKey, string> = {
      ppdBuyer: buyerRevieweeId || '',
      ppdSeller: sellerRevieweeId || '',
      ppdGoxDeliveredToPpd: goxRevieweeId || '',
      ppdGoxDeliveredToBuyer: goxRevieweeId || '',
    };

    setIsSubmitting(true);
    try {
      for (const flow of FLOW_CONFIG) {
        const revieweeId = revieweeByFlow[flow.key];
        const flowQuestions = questionsByFlow[flow.key] || [];

        if (!revieweeId || !flowQuestions.length) {
          continue;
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

        if (!questionRatings.length) {
          continue;
        }

        let success = false;
        let message = '';

        if (isNewReviewApiSupported) {
          try {
            const { data: submitData } = await addReview({
              variables: {
                input: {
                  orderId: resolvedOrderId,
                  revieweeId,
                  target: flow.target,
                  questionRatings,
                },
              },
            });
            success = !!submitData?.addReview?.success;
            message = submitData?.addReview?.message || '';
          } catch (error: any) {
            if (!isSchemaMismatchError(error)) {
              throw error;
            }
            setIsNewReviewApiSupported(false);
          }
        }

        if (!success) {
          const legacyTarget = flow.legacyTarget;
          const resolvedLegacyTarget =
            legacyTargetByRoleRef.current[legacyTarget] ||
            getLegacyTargetCandidates(legacyTarget)[0];
          const { data: legacySubmitData } = await addOrderReview({
            variables: {
              input: {
                orderId: resolvedOrderId,
                revieweeId,
                target: resolvedLegacyTarget,
                reviewType: flow.key === 'ppdBuyer' ? 'Product' : 'Delivery',
                questionRatings,
              },
            },
          });
          success = !!legacySubmitData?.addOrderReview?.success;
          message = legacySubmitData?.addOrderReview?.message || '';
        }

        if (!success) {
          if (isAlreadyReviewedError(message)) {
            continue;
          }
          throw new Error(
            message || `Failed to submit ${flow.toRole} review.`
          );
        }

      }
      await fetchAndHydrateOrderReviews();
      setIsReviewSubmitted(true);
      toast.success('Review submitted successfully.');
    } catch (error: any) {
      console.error('Failed to submit BSPG reviews:', error);
      toast.error(error?.message || 'Failed to submit BSPG reviews.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentStepIndex < FLOW_CONFIG.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
      return;
    }

    handleFinalSubmit();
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
      return {
        name: buyerCompanyName || 'Buyer Company Pvt. LTD',
        address: buyerCompanyAddress || 'N/A',
        image: buyerCompanyImage,
      };
    }

    if (flowKey === 'ppdSeller') {
      return {
        name: sellerCompanyName || 'Seller Company Pvt. LTD',
        address: sellerCompanyAddress || 'N/A',
        image: sellerCompanyImage,
      };
    }

    return {
      name: goxCompanyName || 'CITY Transport Pvt. LTD',
      address: goxCompanyAddress || 'N/A',
      image: goxCompanyImage,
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
  const isLastStep = currentStepIndex === FLOW_CONFIG.length - 1;
  const showBack = currentStepIndex > 0;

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
                            fill="#FFB800"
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
                    Feedback Submited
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
                    fill="#FFB800"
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
          {showBack && (
            <button className={styles.noThanksButton} onClick={handleBack}>
              Back
            </button>
          )}
          <button
            className={styles.giveRatingButton}
            onClick={handleNext}
            disabled={isSubmitting}
          >
            {isLastStep
              ? isBspgFlow
                ? isSubmitting
                  ? 'Submitting...'
                  : 'Final Submit'
                : 'Submit'
              : 'Next'}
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

