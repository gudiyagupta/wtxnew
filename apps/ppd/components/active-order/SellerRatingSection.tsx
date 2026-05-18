'use client';

import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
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

type ReviewFlowKey = string;
type ReviewPoType = 'Transx' | 'Seller' | 'Buyer';
type TransxReviewVariant = 'inbound' | 'outbound';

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
  poType: ReviewPoType;
  order: any;
  toRole: string;
  questionApiToRole: string;
  questionApiRatingType?: string;
  questionApiFilterRatingType?: string;
  target: ReviewPoType;
  legacyTarget: string;
  questions: [string, string, string, string];
  reviewType: 'Delivery' | 'Product';
  variant?: TransxReviewVariant;
}

interface RatingQuestion {
  id: string;
  question: string;
  sequence?: number;
  isActive?: boolean;
  ratingType?: string;
}

interface UploadedMediaFile {
  id: string;
  name: string;
  type: string;
  url: string;
}

const SELLER_QUESTIONS: [string, string, string, string] = [
  'Was the raw material quality as expected?',
  'Was the quantity supplied accurate as per agreement?',
  'Was the material received in proper condition?',
  'Was the raw material prepared and packed appropriately for processing?',
];

const GOX_INBOUND_QUESTIONS: [string, string, string, string] = [
  'Was the raw material delivered in proper condition to the PPD facility?',
  'Was the delivery completed within the agreed timeframe?',
  'Was the material handled and transported properly?',
  'Was coordination during inbound delivery smooth and responsive?',
];

const GOX_OUTBOUND_QUESTIONS: [string, string, string, string] = [
  'Was the shipment picked up from the PPD facility at the scheduled time?',
  'Was the final product handled and transported properly?',
  'Was communication during dispatch clear and professional?',
  'Was the overall logistics service reliable and efficient?',
];

const BUYER_QUESTIONS: [string, string, string, string] = [
  'Preparedness of buyer during pickup?',
  'Buyer communication quality?',
  'Was the loading process smooth?',
  'Buyer provided accurate shipment details?',
];

const createInitialRating = (): RatingData => ({
  responsive: 0,
  productAsDescribed: 0,
  priceFair: 0,
  packagingProper: 0,
  comments: '',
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

const parseReviewValue = (value: any) => {
  if (!value) return null;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
};

const ensureReviewArray = (value: any) => {
  const parsed = parseReviewValue(value);
  if (Array.isArray(parsed)) return parsed;
  if (parsed) return [parsed];
  return [];
};

const parseReviewFlagValue = (value: any): boolean | null => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
  }

  if (typeof value === 'string') {
    const normalizedValue = value.trim().toLowerCase();
    if (normalizedValue === 'true') return true;
    if (normalizedValue === 'false') return false;
  }

  return null;
};

const getQueueItemId = (item: any, fallbackId: string) =>
  [
    item?.id,
    item?.orderId,
    item?.poId,
    item?.sellerPoId,
    item?.buyerId,
    item?.transxOrderId,
    item?.mainOrderId,
    item?.sellerId,
    item?.transxId,
  ]
    .map((value) => String(value || '').trim())
    .find(Boolean) || fallbackId;

const getQueueCandidateIds = (item: any) =>
  [
    item?.id,
    item?.orderId,
    item?.poId,
    item?.sellerPoId,
    item?.buyerId,
    item?.transxOrderId,
    item?.mainOrderId,
    item?.sellerId,
    item?.transxId,
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

const findMatchedOrderDetail = (item: any, orderDetails: any[] = []) => {
  const candidateIds = getQueueCandidateIds(item);
  return (
    orderDetails.find((detail: any) =>
      getQueueCandidateIds(detail).some((detailId) => candidateIds.includes(detailId))
    ) ||
    (orderDetails.length === 1 ? orderDetails[0] : null)
  );
};

const mergeMatchedOrderDetail = (
  item: any,
  orderDetails: any[] = [],
  poType?: ReviewPoType
) => {
  const matchedDetail = findMatchedOrderDetail(item, orderDetails);
  if (!matchedDetail) {
    return item;
  }

  return {
    ...matchedDetail,
    ...item,
    isReviewAdded: item?.isReviewAdded ?? matchedDetail?.isReviewAdded,
    isTransxReviewAdded:
      poType === 'Transx'
        ? item?.isTransxReviewAdded ?? matchedDetail?.isTransxReviewAdded
        : item?.isTransxReviewAdded,
  };
};

const isReviewPending = (item: any, poType: ReviewPoType) => {
  if (!item) {
    return false;
  }

  const reviewAddedFlag = parseReviewFlagValue(item?.isReviewAdded);
  if (reviewAddedFlag !== null) {
    return reviewAddedFlag === false;
  }

  if (poType === 'Transx') {
    const transxReviewFlag = parseReviewFlagValue(item?.isTransxReviewAdded);
    if (transxReviewFlag !== null) {
      return transxReviewFlag === false;
    }
  }

  return true;
};

const getBuyerOrders = (connectedOrdersData?: any) => {
  const directOrders = ensureReviewArray(connectedOrdersData?.orders);
  if (directOrders.length) {
    return directOrders;
  }
  const nestedOrders = ensureReviewArray(connectedOrdersData?.order?.orders);
  if (nestedOrders.length) {
    return nestedOrders;
  }
  return ensureReviewArray(connectedOrdersData?.order);
};

const getTransxReviewVariant = (item: any): TransxReviewVariant => {
  const signal = [
    item?.transXOrderType,
    item?.transxOrderType,
    item?.serviceType,
    item?.title,
    item?.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  if (
    signal.includes('TRANSX_DELIVERY') ||
    signal.includes('FINAL PICKUP FROM PPD') ||
    signal.includes('DELIVERY TO BUYER') ||
    signal.includes('OUTBOUND') ||
    signal.includes('BUYER')
  ) {
    return 'outbound';
  }

  return 'inbound';
};

const isInboundOrder = (item: any): boolean => {
  if (item?.inbound === true) return true;
  if (typeof item?.inbound === 'string' && item.inbound.trim().toLowerCase() === 'true') return true;
  if (typeof item?.inbound === 'number' && item.inbound === 1) return true;
  return false;
};

const getTransxQuestionRatingType = (item: any) => {
  return isInboundOrder(item) ? 'GoX -> PPD' : 'PPD -> GoX';
};

const getTransxApiRatingType = (item: any) => {
  // inbound===false → "PPD -> GoX" → show inbound questions from API
  // inbound===true  → "GoX -> PPD" → show outbound questions from API
  return isInboundOrder(item) ? 'PPD -> GoX (Outbound)' : 'PPD -> GoX (Inbound)';
};

const createQueueFlow = (
  item: any,
  poType: ReviewPoType,
  index: number
): ReviewFlowConfig => {
  const baseFlow: ReviewFlowConfig = {
    key: `${poType}:${getQueueItemId(item, `${poType.toLowerCase()}-${index}`)}`,
    poType,
    order: {
      ...item,
      poType,
    },
    toRole: poType,
    questionApiToRole: poType === 'Transx' ? 'GoX' : poType,
    questionApiRatingType: `PPD -> ${poType === 'Transx' ? 'GoX' : poType}`,
    target: poType,
    legacyTarget:
      poType === 'Seller' ? 'Seller' : poType === 'Buyer' ? 'Buyer' : 'Transx',
    questions:
      poType === 'Seller'
        ? SELLER_QUESTIONS
        : poType === 'Buyer'
          ? BUYER_QUESTIONS
          : GOX_INBOUND_QUESTIONS,
    reviewType: poType === 'Buyer' ? 'Product' : 'Delivery',
  };

  if (poType === 'Transx') {
    const variant = getTransxReviewVariant(item);
    return {
      ...baseFlow,
      variant,
      toRole: variant === 'outbound' ? 'GoX (Outbound)' : 'GoX (Inbound)',
      questionApiToRole: 'GoX',
      questionApiRatingType: getTransxQuestionRatingType(item),
      questionApiFilterRatingType: getTransxApiRatingType(item),
      questions:
        variant === 'outbound'
          ? GOX_OUTBOUND_QUESTIONS
          : GOX_INBOUND_QUESTIONS,
    };
  }

  if (poType === 'Buyer') {
    return {
      ...baseFlow,
      toRole: 'Buyer',
      questionApiToRole: 'Buyer',
      questionApiRatingType: 'PPD -> Buyer',
      questions: BUYER_QUESTIONS,
    };
  }

  return {
    ...baseFlow,
    toRole: 'Seller',
    questionApiToRole: 'Seller',
    questionApiRatingType: 'PPD -> Seller',
    questions: SELLER_QUESTIONS,
  };
};

const buildReviewQueue = (
  connectedOrdersData?: any,
  orderDetailsData?: any,
  includeBuyer = false
): ReviewFlowConfig[] => {
  const sellerOrderDetails = ensureReviewArray(orderDetailsData?.sellerOrderDetails);
  const transxOrderDetails = ensureReviewArray(orderDetailsData?.transxOrderDetails);
  const pendingTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
    ? connectedOrdersData.transxOrders
      .map((item: any) =>
        mergeMatchedOrderDetail(item, transxOrderDetails, 'Transx')
      )
      .filter((item: any) => isReviewPending(item, 'Transx'))
    : [];
  const pendingSellerOrders = Array.isArray(connectedOrdersData?.sellerOrders)
    ? connectedOrdersData.sellerOrders
      .map((item: any) =>
        mergeMatchedOrderDetail(item, sellerOrderDetails, 'Seller')
      )
      .filter((item: any) => isReviewPending(item, 'Seller'))
    : [];
  const pendingBuyerOrders = includeBuyer
    ? getBuyerOrders(connectedOrdersData).filter(
      (item: any) => isReviewPending(item, 'Buyer')
    )
    : [];

  return [
    ...pendingTransxOrders.map((item: any, index: number) =>
      createQueueFlow(item, 'Transx', index)
    ),
    ...pendingSellerOrders.map((item: any, index: number) =>
      createQueueFlow(item, 'Seller', index)
    ),
    ...pendingBuyerOrders.map((item: any, index: number) =>
      createQueueFlow(item, 'Buyer', index)
    ),
  ];
};

const buildSubmittedReviewFlows = (
  connectedOrdersData?: any,
  orderDetailsData?: any,
  includeBuyer = false
): ReviewFlowConfig[] => {
  const sellerOrderDetails = ensureReviewArray(orderDetailsData?.sellerOrderDetails);
  const transxOrderDetails = ensureReviewArray(orderDetailsData?.transxOrderDetails);
  const submittedTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
    ? connectedOrdersData.transxOrders
      .map((item: any) =>
        mergeMatchedOrderDetail(item, transxOrderDetails, 'Transx')
      )
      .filter((item: any) => !isReviewPending(item, 'Transx'))
    : [];
  const submittedSellerOrders = Array.isArray(connectedOrdersData?.sellerOrders)
    ? connectedOrdersData.sellerOrders
      .map((item: any) =>
        mergeMatchedOrderDetail(item, sellerOrderDetails, 'Seller')
      )
      .filter((item: any) => !isReviewPending(item, 'Seller'))
    : [];
  const submittedBuyerOrders = includeBuyer
    ? getBuyerOrders(connectedOrdersData).filter(
      (item: any) => !isReviewPending(item, 'Buyer')
    )
    : [];

  return [
    ...submittedTransxOrders.map((item: any, index: number) =>
      createQueueFlow(item, 'Transx', index)
    ),
    ...submittedSellerOrders.map((item: any, index: number) =>
      createQueueFlow(item, 'Seller', index)
    ),
    ...submittedBuyerOrders.map((item: any, index: number) =>
      createQueueFlow(item, 'Buyer', index)
    ),
  ];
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
  const isBspgFlow =
    flowSignal.includes('BSPG') ||
    flowSignal.includes('BSGP') ||
    flowSignal.includes('FINAL PICKUP FROM PPD') ||
    flowSignal.includes('BUYER > GOX');
  const reviewOrderFlow = isBspgFlow ? 'BSPG' : 'BSG';
  const [reviewQueue, setReviewQueue] = useState<ReviewFlowConfig[]>(() =>
    buildReviewQueue(connectedOrdersData, orderDetailsData, isBspgFlow)
  );
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [ratingsByFlow, setRatingsByFlow] = useState<
    Record<ReviewFlowKey, RatingData>
  >({});
  const [questionsByFlow, setQuestionsByFlow] = useState<
    Partial<Record<ReviewFlowKey, RatingQuestion[]>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [lastCompletedFlow, setLastCompletedFlow] =
    useState<ReviewFlowConfig | null>(null);
  const [isNewReviewApiSupported, setIsNewReviewApiSupported] = useState(true);
  const [filesByFlow, setFilesByFlow] = useState<
    Record<ReviewFlowKey, UploadedMediaFile[]>
  >({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const legacyTargetByRoleRef = useRef<Record<string, string>>({});
  const questionCacheRef = useRef<Record<string, RatingQuestion[]>>({});
  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [getFeedbackQuestions] = useLazyQuery(LEGACY_GET_FEEDBACK_QUESTIONS);
  const [addReview] = useMutation(ADD_REVIEW);
  const sourceReviewQueue = useMemo(
    () => buildReviewQueue(connectedOrdersData, orderDetailsData, isBspgFlow),
    [connectedOrdersData, orderDetailsData, isBspgFlow]
  );
  const submittedReviewFlows = useMemo(() => {
    const flows = buildSubmittedReviewFlows(
      connectedOrdersData,
      orderDetailsData,
      isBspgFlow
    );

    if (
      lastCompletedFlow &&
      !flows.some((flow) => flow.key === lastCompletedFlow.key)
    ) {
      return [...flows, lastCompletedFlow];
    }

    return flows;
  }, [connectedOrdersData, orderDetailsData, isBspgFlow, lastCompletedFlow]);
  const sourceQueueSignature = useMemo(
    () => sourceReviewQueue.map((flow) => flow.key).join('|'),
    [sourceReviewQueue]
  );

  useEffect(() => {
    setReviewQueue(sourceReviewQueue);
    setCurrentStepIndex((prevIndex) => {
      if (sourceReviewQueue.length === 0) return 0;
      return Math.min(prevIndex, sourceReviewQueue.length - 1);
    });
  }, [sourceQueueSignature, sourceReviewQueue]);

  useEffect(() => {
    setReviewQueue(sourceReviewQueue);
    setCurrentStepIndex(0);
    setRatingsByFlow({});
    setQuestionsByFlow({});
    setFilesByFlow({});
    setLastCompletedFlow(null);
    questionCacheRef.current = {};
  }, [resolvedOrderId, sourceReviewQueue]);

  const currentFlow = reviewQueue[currentStepIndex] || null;
  const currentFlowKey = currentFlow?.key || '';
  const isReviewSubmitted = reviewQueue.length === 0;
  const currentRatings = currentFlowKey
    ? ratingsByFlow[currentFlowKey] || createInitialRating()
    : createInitialRating();
  const currentFiles = currentFlowKey ? filesByFlow[currentFlowKey] || [] : [];
  const apiQuestions = currentFlowKey ? (questionsByFlow[currentFlowKey] ?? []) : [];
  const currentQuestions = ratingFieldOrder.map(
    (_, index) =>
      apiQuestions[index]?.question ||
      currentFlow?.questions[index] ||
      GOX_INBOUND_QUESTIONS[index]
  );

  const getLegacyTargetCandidates = (role: string) => {
    if (role === 'Buyer') return ['Buyer', 'BUYER'];
    if (role === 'Seller') return ['Seller', 'SELLER'];
    if (role === 'Transx') return ['Transx', 'TRANSX'];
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
      msg.includes('is not defined by type') ||
      (msg.includes('status code 400') &&
        (msg.includes('ListRatingQuestionsByRoleInput') ||
          msg.includes('AddReviewInput') ||
          msg.includes('listRatingQuestionsByRole') ||
          msg.includes('addReview')))
    );
  };

  const isUnsupportedInputFieldError = (error: any, fieldName: string) => {
    const messages = [
      String(error?.message || ''),
      ...(error?.graphQLErrors || []).map((item: any) => String(item?.message || '')),
      ...((error?.networkError?.result?.errors || []).map((item: any) =>
        String(item?.message || '')
      ) || []),
    ];

    return messages.some(
      (message) =>
        message.includes(`Field "${fieldName}" is not defined by type`) ||
        message.includes(`Field '${fieldName}' is not defined by type`)
    );
  };

  const isAlreadyReviewedError = (message?: string) =>
    String(message || '')
      .toLowerCase()
      .includes('already submitted a review') ||
    String(message || '')
      .toLowerCase()
      .includes('review already submitted') ||
    String(message || '')
      .toLowerCase()
      .includes('already review submitted');

  useEffect(() => {
    const fetchQuestionsForCurrentStep = async () => {
      if (!currentFlow || !currentFlowKey) return;

      const cacheKey = [
        reviewOrderFlow,
        currentFlow.questionApiToRole,
        currentFlow.questionApiRatingType || '',
      ].join(':');
      const cachedQuestions = questionCacheRef.current[cacheKey];
      if (cachedQuestions) {
        setQuestionsByFlow((prev) => ({
          ...prev,
          [currentFlowKey]: cachedQuestions,
        }));
        return;
      }

      try {
        if (isNewReviewApiSupported) {
          const questionInputCandidates = currentFlow.questionApiRatingType
            ? [
              {
                fromRole: 'PPD',
                toRole: currentFlow.questionApiToRole,
                orderFlow: 'BSPG',
                ratingType: currentFlow.questionApiRatingType,
              },
              {
                fromRole: 'PPD',
                toRole: currentFlow.questionApiToRole,
                orderFlow: 'BSPG',
              },
            ]
            : [
              {
                fromRole: 'PPD',
                toRole: currentFlow.questionApiToRole,
                orderFlow: 'BSPG',
              },
            ];
          let shouldDisableNewReviewApi = false;

          for (const input of questionInputCandidates) {
            try {
              const { data } = await listRatingQuestionsByRole({
                variables: {
                  input,
                },
                fetchPolicy: 'network-only',
              });

              if (data?.listRatingQuestionsByRole?.success) {
                const allItems: RatingQuestion[] = data?.listRatingQuestionsByRole?.items || [];
                const ratingTypeFilter = currentFlow.questionApiFilterRatingType || null;
                const apiItems: RatingQuestion[] = (
                  ratingTypeFilter
                    ? allItems.filter((q) => q?.ratingType === ratingTypeFilter)
                    : allItems
                )
                  .sort(
                    (a: RatingQuestion, b: RatingQuestion) =>
                      (a?.sequence || 0) - (b?.sequence || 0)
                  );

                if (apiItems.length > 0) {
                  questionCacheRef.current[cacheKey] = apiItems;
                  setQuestionsByFlow((prev) => ({
                    ...prev,
                    [currentFlowKey]: apiItems,
                  }));
                  return;
                }
              }
            } catch (error: any) {
              if (
                Object.prototype.hasOwnProperty.call(input, 'ratingType') &&
                isUnsupportedInputFieldError(error, 'ratingType')
              ) {
                continue;
              }

              if (isSchemaMismatchError(error)) {
                shouldDisableNewReviewApi = true;
                break;
              }
            }
          }

          if (shouldDisableNewReviewApi) {
            setIsNewReviewApiSupported(false);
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

              questionCacheRef.current[cacheKey] = fallbackItems;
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
    currentFlowKey,
    currentFlow?.questionApiToRole,
    currentFlow?.questionApiRatingType,
    currentFlow?.questionApiFilterRatingType,
    currentFlow?.legacyTarget,
    getFeedbackQuestions,
    isNewReviewApiSupported,
    listRatingQuestionsByRole,
    reviewOrderFlow,
  ]);

  const handleStarClick = (
    flowKey: ReviewFlowKey,
    category: keyof Omit<RatingData, 'comments'>,
    value: number
  ) => {
    setRatingsByFlow((prev) => ({
      ...prev,
      [flowKey]: {
        ...(prev[flowKey] || createInitialRating()),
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
        ...(prev[flowKey] || createInitialRating()),
        comments: e.target.value,
      },
    }));
  };

  const getRevieweeId = (flow: ReviewFlowConfig) => {
    if (flow.poType === 'Buyer') {
      return (
        flow.order?.buyer?.id ||
        flow.order?.buyerId ||
        buyerRevieweeId ||
        ''
      );
    }

    if (flow.poType === 'Seller') {
      return (
        flow.order?.seller?.id ||
        flow.order?.seller?.sellerId ||
        flow.order?.seller?.userId ||
        flow.order?.sellerId ||
        sellerRevieweeId ||
        ''
      );
    }

    return (
      flow.order?.transx?.id ||
      flow.order?.transxId ||
      flow.order?.transxOrderId ||
      goxRevieweeId ||
      ''
    );
  };

  const getReviewOrderId = (flow: ReviewFlowConfig) =>
    [
      flow.order?.id,
      flow.order?.orderId,
      flow.order?.poId,
      flow.order?.sellerPoId,
      flow.order?.transxOrderId,
      flow.order?.mainOrderId,
      resolvedOrderId,
    ]
      .map((value) => String(value || '').trim())
      .find(Boolean) || '';

  const submitReviewStep = async (flow: ReviewFlowConfig) => {
    const reviewOrderId = getReviewOrderId(flow);
    if (!reviewOrderId) {
      toast.error('Order ID is required for review submission.');
      return false;
    }

    try {
      const revieweeId = getRevieweeId(flow);
      const flowQuestions = questionsByFlow[flow.key] || [];
      const flowRatings = ratingsByFlow[flow.key] || createInitialRating();
      const flowFiles = filesByFlow[flow.key] || [];

      if (!revieweeId) {
        return true;
      }

      const questionRatings = ratingFieldOrder
        .map((field, index) => {
          const questionId = flowQuestions[index]?.id;
          if (!questionId) return null;
          return {
            questionId,
            rating: Number(flowRatings[field] || 0),
          };
        })
        .filter((item): item is { questionId: string; rating: number } => !!item);

      const { data: submitData } = await addReview({
        variables: {
          input: {
            reviewMedia:
              flowFiles.length > 0
                ? flowFiles.map((file) => ({
                  fileType: file.type,
                  fileUrl: file.url,
                }))
                : null,
            comment: flowRatings.comments?.trim()
              ? flowRatings.comments.trim()
              : null,
            orderId: reviewOrderId,
            questionRatings,
            reviewType: flow.reviewType,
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
    if (!currentFlow) return;

    setIsSubmitting(true);
    try {
      const saved = await submitReviewStep(currentFlow);
      if (!saved) return;

      const nextQueue = reviewQueue.filter((_, index) => index !== currentStepIndex);
      setLastCompletedFlow(currentFlow);
      setReviewQueue(nextQueue);
      setCurrentStepIndex(() => {
        if (nextQueue.length === 0) return 0;
        return Math.min(currentStepIndex, nextQueue.length - 1);
      });
      await refetchConnectedOrders?.();

      if (nextQueue.length === 0) {
        toast.success('Review submitted successfully.');
      }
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
      [flowKey]: (prev[flowKey] || []).filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const getCompanyDetails = (flow: ReviewFlowConfig | null) => {
    if (!flow) {
      return {
        name:
          sellerCompanyName ||
          goxCompanyName ||
          buyerCompanyName ||
          'WTX',
        address:
          sellerCompanyAddress ||
          goxCompanyAddress ||
          buyerCompanyAddress ||
          'N/A',
        image: sellerCompanyImage || goxCompanyImage || buyerCompanyImage,
        averageRating: 0,
      };
    }

    if (flow.poType === 'Seller') {
      const sellerEntity = flow.order?.seller || {};
      return {
        name:
          sellerEntity?.businessName ||
          flow.order?.businessName ||
          sellerCompanyName ||
          orderDetailsData?.seller?.businessName ||
          'Seller Company Pvt. LTD',
        address:
          sellerEntity?.address
            ? formatAddressValue(sellerEntity.address)
            : formatAddressValue(
              flow.order?.deliveryAddress || flow.order?.pickupAddress
            ) ||
            sellerCompanyAddress ||
            'N/A',
        image:
          sellerEntity?.profileImage ||
          sellerEntity?.image ||
          flow.order?.sellerImage ||
          sellerCompanyImage,
        averageRating:
          flow.order?.averageRating ??
          sellerEntity?.averageRating ??
          0,
      };
    }

    if (flow.poType === 'Buyer') {
      const buyerEntity = flow.order?.buyer || {};
      return {
        name:
          buyerEntity?.businessName ||
          buyerEntity?.fullName ||
          buyerEntity?.name ||
          flow.order?.businessName ||
          buyerCompanyName ||
          orderDetailsData?.buyer?.businessName ||
          orderDetailsData?.buyer?.fullName ||
          orderDetailsData?.buyer?.name ||
          'Buyer Company Pvt. LTD',
        address:
          buyerEntity?.address
            ? formatAddressValue(buyerEntity.address)
            : formatAddressValue(
              flow.order?.deliveryAddress || flow.order?.pickupAddress
            ) ||
            buyerCompanyAddress ||
            'N/A',
        image:
          buyerEntity?.profileImage ||
          buyerEntity?.image ||
          flow.order?.buyerImage ||
          buyerCompanyImage,
        averageRating:
          flow.order?.averageRating ??
          buyerEntity?.averageRating ??
          0,
      };
    }

    const transxEntity = flow.order?.transx || {};
    return {
      name:
        transxEntity?.businessName ||
        flow.order?.businessName ||
        flow.order?.title ||
        goxCompanyName ||
        'CITY Transport Pvt. LTD',
      address:
        transxEntity?.address
          ? formatAddressValue(transxEntity.address)
          : formatAddressValue(
            flow.order?.pickupAddress || flow.order?.deliveryAddress
          ) ||
          goxCompanyAddress ||
          'N/A',
      image:
        flow.order?.transxImage ||
        transxEntity?.profileImage ||
        transxEntity?.image ||
        goxCompanyImage,
      averageRating:
        flow.order?.averageRating ??
        transxEntity?.averageRating ??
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

  if (
    !connectedOrdersData ||
    (!reviewQueue.length && sourceReviewQueue.length > 0 && !lastCompletedFlow)
  ) {
    return null;
  }

  const company = getCompanyDetails(currentFlow);
  const hasPendingStepAfterCurrent = currentStepIndex < reviewQueue.length - 1;
  const connectedBuyerOrders = getBuyerOrders(connectedOrdersData);
  const submittedFlow =
    lastCompletedFlow ||
    (Array.isArray(connectedOrdersData?.transxOrders) &&
      connectedOrdersData.transxOrders.length > 0
      ? createQueueFlow(connectedOrdersData.transxOrders[0], 'Transx', 0)
      : Array.isArray(connectedOrdersData?.sellerOrders) &&
        connectedOrdersData.sellerOrders.length > 0
        ? createQueueFlow(connectedOrdersData.sellerOrders[0], 'Seller', 0)
        : isBspgFlow && connectedBuyerOrders.length > 0
          ? createQueueFlow(connectedBuyerOrders[0], 'Buyer', 0)
        : null);
  const submittedDisplayFlows = submittedReviewFlows.length
    ? submittedReviewFlows
    : submittedFlow
      ? [submittedFlow]
      : [];

  if (isReviewSubmitted) {
    return (
      <>
        {submittedDisplayFlows.map((flow, index) => {
          const submittedCompany = getCompanyDetails(flow);
          return (
            <div
              key={`${flow.key || 'submitted'}-${index}`}
              className={styles.ratingSection}
            >
              <div className={styles.companyHeader}>
                <div className={styles.companyInfo}>
                  <div className={styles.companyLogo}>
                    {submittedCompany.image ? (
                      <img src={submittedCompany.image} alt={submittedCompany.name} />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" className={styles.flameIcon}>
                        <path
                          d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z"
                          fill={`url(#flameGradientPpdSubmitted-${index})`}
                        />
                        <defs>
                          <linearGradient
                            id={`flameGradientPpdSubmitted-${index}`}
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

