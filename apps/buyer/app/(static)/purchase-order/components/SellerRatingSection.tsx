'use client';

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { useMutation, useLazyQuery } from '@apollo/client';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  LIST_RATING_QUESTIONS_BY_ROLE,
  LEGACY_GET_FEEDBACK_QUESTIONS,
  ADD_REVIEW,
  LEGACY_ADD_ORDER_REVIEW,
  GET_REVIEW,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import styles from '../page.module.css';

interface Question {
  id: string;
  ratingTypeId?: string;
  ratingType?: string;
  fromRole?: string;
  toRole?: string;
  orderFlow?: string;
  question: string;
  weight?: number;
  sequence?: number;
  isActive: boolean;
}

interface QuestionRating {
  questionId: string;
  rating: number;
}

interface MediaFile {
  id: string;
  name: string;
  type: string;
  url: string;
}

export interface SellerRatingSectionRef {
  submitFeedback: () => Promise<boolean>;
}

interface SellerRatingSectionProps {
  orderData: any;
  onSuccess?: () => void;
  target?: 'Transx' | 'Seller' | 'Ppd';
  reviewType?: 'Delivery' | 'Product' | 'Order';
  revieweeId?: string;
  productId?: string | null;
  commentsRequired?: boolean;
  mediaRequired?: boolean;
  commentsPlaceholder?: string;
  uploadNoteText?: string;
  resetOnSuccess?: boolean;
  fetchReviewAfterSubmit?: boolean;
  orderFlow?: 'BSG' | 'BSPG' | string;
}

const SellerRatingSection = forwardRef<SellerRatingSectionRef, SellerRatingSectionProps>(
  (
    {
      orderData,
      onSuccess,
      target = 'Transx',
      reviewType = 'Delivery',
      revieweeId,
      productId,
      commentsRequired = true,
      mediaRequired = true,
      commentsPlaceholder = 'Type your Comments (required)',
      uploadNoteText = 'Attach any supporting document (required) Note you can upload maximum 5 document',
      resetOnSuccess = true,
      fetchReviewAfterSubmit = true,
      orderFlow = 'BSG',
    },
    ref
  ) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNewReviewApiSupported, setIsNewReviewApiSupported] = useState(
    process.env.NEXT_PUBLIC_ENABLE_NEW_REVIEW_API === 'true'
  );
  const legacyTargetByRoleRef = useRef<Record<string, string>>({});
  const submitLockRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get order details
  const orderId = orderData?.id || '';
  const resolvedRevieweeId =
    (revieweeId && String(revieweeId).trim()) ||
    (target === 'Transx'
      ? orderData?.transx?.id ||
        orderData?.transxId ||
        orderData?.transxID
      : target === 'Seller'
      ? orderData?.seller?.id ||
        orderData?.seller?.sellerId ||
        orderData?.seller?.userId ||
        (typeof orderData?.seller === 'string' ? orderData?.seller : null) ||
        orderData?.sellerId ||
        orderData?.sellerID ||
        orderData?.quoteData?.sellerId ||
        orderData?.sellerPo?.sellerId ||
        orderData?.sellerOrderDetails?.find((item: any) => item?.sellerId)?.sellerId ||
        orderData?.transxOrderDetails?.find((item: any) => item?.sellerId)?.sellerId
      : target === 'Ppd'
      ? orderData?.ppd?.id ||
        orderData?.ppdr?.id ||
        orderData?.ppdId ||
        orderData?.ppdID
      : '') ||
    '';
  const resolvedProductId = productId ?? orderData?.item?.id ?? null;
  const getLegacyTargetCandidates = (role: string) => {
    if (role === 'Ppd') return ['PPD', 'Ppd'];
    if (role === 'Seller') return ['Seller', 'SELLER'];
    if (role === 'Transx') return ['Transx', 'TRANSX'];
    return [role];
  };

  // Review APIs (new + legacy fallback for schema compatibility)
  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [getFeedbackQuestions] = useLazyQuery(LEGACY_GET_FEEDBACK_QUESTIONS);
  const [addReview] = useMutation(ADD_REVIEW);
  const [addOrderReview] = useMutation(LEGACY_ADD_ORDER_REVIEW);
  const [getReviewById] = useLazyQuery(GET_REVIEW);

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

    const fallbackMsg = String(error?.message || '');
    return (
      fallbackMsg.includes('Unknown type') ||
      fallbackMsg.includes('Cannot query field') ||
      (fallbackMsg.includes('status code 400') &&
        (fallbackMsg.includes('AddReviewInput') ||
          fallbackMsg.includes('listRatingQuestionsByRole') ||
          fallbackMsg.includes('addReview')))
    );
  };

  const isAlreadySubmittedMessage = (message: string) => {
    const normalized = String(message || '').toLowerCase();
    return (
      normalized.includes('already review submitted') ||
      normalized.includes('review already submitted')
    );
  };

  // Validation schema
  const validationSchema = yup.object().shape({
    questionRatings: yup
      .object()
      .test('has-ratings', 'At least one rating is required', function (value) {
        if (!value) return false;
        return Object.values(value).some((rating: any) => Number(rating) > 0);
      }),
    mediaFiles: mediaRequired
      ? yup
          .array()
          .min(1, 'At least one attachment is required')
          .required('Attachments are required')
      : yup.array(),
    comments: commentsRequired
      ? yup
          .string()
          .trim()
          .required('Comments are required')
          .min(1, 'Comments cannot be empty')
      : yup.string().trim(),
  });

  // Formik form
  const formik = useFormik({
    initialValues: {
      questionRatings: {} as Record<string, number>,
      comments: '',
      mediaFiles: [] as MediaFile[],
    },
    validationSchema,
    onSubmit: async (values) => {
      await handleSubmitFeedback(values);
    },
  });

  const normalizeAndSetQuestions = (items: any[] = []) => {
    const activeQuestions = items
      .filter(
        (q: Question) =>
          q?.isActive &&
          (!q?.toRole || q.toRole.toLowerCase() === String(target).toLowerCase())
      )
      .sort((a: Question, b: Question) => (a?.sequence || 0) - (b?.sequence || 0));

    setQuestions(activeQuestions);
    const initialRatings: Record<string, number> = {};
    activeQuestions.forEach((q: Question) => {
      initialRatings[q.id] = 0;
    });
    formik.setFieldValue('questionRatings', initialRatings);
  };

  useEffect(() => {
    const loadQuestions = async () => {
      if (!target) return;
      setQuestionsLoading(true);
      try {
        if (isNewReviewApiSupported) {
          try {
            const { data } = await listRatingQuestionsByRole({
              variables: {
                input: {
                  fromRole: 'Buyer',
                  toRole: target,
                  orderFlow,
                },
              },
              fetchPolicy: 'network-only',
            });

            if (data?.listRatingQuestionsByRole?.success) {
              normalizeAndSetQuestions(data?.listRatingQuestionsByRole?.items || []);
              return;
            }
          } catch (error: any) {
            if (isSchemaMismatchError(error)) {
              setIsNewReviewApiSupported(false);
            } else {
              console.error('Error fetching rating questions:', error);
            }
          }
        }

        try {
          const candidates = legacyTargetByRoleRef.current[target] ? [legacyTargetByRoleRef.current[target]] : getLegacyTargetCandidates(target);
          let loaded = false;
          let lastError: any = null;

          for (const candidate of candidates) {
            try {
              const { data: fallbackData } = await getFeedbackQuestions({
                variables: { target: candidate },
                fetchPolicy: 'network-only',
              });

              if (fallbackData?.getFeedbackQuestions?.success) {
                legacyTargetByRoleRef.current[target] = candidate;
                normalizeAndSetQuestions(fallbackData?.getFeedbackQuestions?.items || []);
                loaded = true;
                break;
              }
            } catch (candidateError: any) {
              lastError = candidateError;
            }
          }

          if (!loaded) {
            if (lastError) {
              console.error('Fallback questions API error:', lastError);
            }
            setQuestions([]);
            formik.setFieldValue('questionRatings', {});
          }
        } catch (fallbackError: any) {
          console.error('Fallback questions API error:', fallbackError);
          setQuestions([]);
          formik.setFieldValue('questionRatings', {});
        }
      } finally {
        setQuestionsLoading(false);
      }
    };

    loadQuestions();
  }, [target, orderFlow, listRatingQuestionsByRole, getFeedbackQuestions, isNewReviewApiSupported]);

  const handleStarClick = (questionId: string, value: number) => {
    const updatedRatings = {
      ...formik.values.questionRatings,
      [questionId]: value,
    };
    formik.setFieldValue('questionRatings', updatedRatings);
    // Clear rating error when user selects a rating
    if (formik.errors.questionRatings) {
      formik.setFieldError('questionRatings', undefined);
    }
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    formik.setFieldValue('comments', e.target.value);
    // Clear comment error when user types
    if (formik.errors.comments) {
      formik.setFieldError('comments', undefined);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const maxFiles = 5;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('The selected file is empty. Please upload a valid file.');
        return;
      }

      if (file.size > maxFileSize) {
        toast.error('File exceeds the 10 MB size limit. Please upload a smaller file.');
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error(
          'Unsupported file type. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.'
        );
        return;
      }

      if (mediaFiles.length >= maxFiles) {
        toast.error('You can upload a maximum of 5 files.');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsUploading(true);

        const fileExt = file.name.split('.').pop();
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newFile: MediaFile = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        const updatedFiles = [...mediaFiles, newFile];
        setMediaFiles(updatedFiles);
        formik.setFieldValue('mediaFiles', updatedFiles);
        // Clear attachment error when user uploads a file
        if (formik.errors.mediaFiles) {
          formik.setFieldError('mediaFiles', undefined);
        }
        toast.success('File uploaded successfully');
      } catch (error) {
        console.error('File upload error:', error);
        toast.error('File upload failed. Please try again.');
      } finally {
        setIsUploading(false);
        toast.dismiss(toastId);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const handleRemoveFile = (fileId: string) => {
    const updatedFiles = mediaFiles.filter((f) => f.id !== fileId);
    setMediaFiles(updatedFiles);
    formik.setFieldValue('mediaFiles', updatedFiles);
  };

  const handleSubmitFeedback = async (values: typeof formik.values): Promise<boolean> => {
    if (!orderId) {
      toast.error('Order ID is missing.');
      return false;
    }

    if (!resolvedRevieweeId) {
      toast.error(`${target} ID is missing.`);
      return false;
    }

    if (submitLockRef.current || isSubmitting) {
      return false;
    }

    try {
      submitLockRef.current = true;
      setIsSubmitting(true);

      // Map question ratings to the required format
      const questionRatingsArray: QuestionRating[] = Object.entries(values.questionRatings)
        .filter(([_, rating]) => rating > 0)
        .map(([questionId, rating]) => ({
          questionId,
          rating,
        }));

      // Map media files to the required format
      const mediaArray = values.mediaFiles.map((file) => ({
        id: file.id,
        name: file.name,
        type: file.type,
        url: file.url,
      }));

      const input = {
        target,
        revieweeId: resolvedRevieweeId,
        reviewType,
        questionRatings: questionRatingsArray,
        orderId: orderId,
        comment: values.comments?.trim() ? values.comments.trim() : null,
        ...(resolvedProductId ? { productId: resolvedProductId } : {}),
        media: mediaArray.length > 0 ? mediaArray : null,
      };
      const legacyReviewType =
        reviewType === 'Order'
          ? target === 'Seller'
            ? 'Product'
            : 'Delivery'
          : reviewType;
      const legacyInput = {
        ...input,
        target:
          legacyTargetByRoleRef.current[target] ||
          getLegacyTargetCandidates(target)[0],
        reviewType: legacyReviewType,
      };

      let submitSuccess = false;
      let submitMessage = '';

      const fetchAllReviewsForOrder = async (): Promise<boolean> => {
        if (!fetchReviewAfterSubmit) return true;
        try {
          const { data: reviewData } = await getReviewById({
            variables: {
              input: {
                orderId,
              },
            },
            fetchPolicy: 'network-only',
          });
          if (!reviewData?.getReview?.success) {
            toast.error(
              reviewData?.getReview?.message ||
                'Review submitted, but failed to fetch review details.'
            );
            return false;
          }
          return true;
        } catch (reviewError: any) {
          if (isSchemaMismatchError(reviewError)) {
            setIsNewReviewApiSupported(false);
          } else {
            console.error('Error fetching review details:', reviewError);
            toast.error('Review submitted, but failed to fetch review details.');
          }
          return false;
        }
      };

      if (isNewReviewApiSupported) {
        try {
          const { data } = await addReview({
            variables: {
              input,
            },
          });

          submitSuccess = !!data?.addReview?.success;
          submitMessage = data?.addReview?.message || '';
        } catch (error: any) {
          if (!isSchemaMismatchError(error)) {
            throw error;
          }
          setIsNewReviewApiSupported(false);
          const { data: fallbackData } = await addOrderReview({
            variables: {
              input: legacyInput,
            },
          });

          submitSuccess = !!fallbackData?.addOrderReview?.success;
          submitMessage = fallbackData?.addOrderReview?.message || '';
        }
      } else {
        const { data: fallbackData } = await addOrderReview({
          variables: {
            input: legacyInput,
          },
        });

        submitSuccess = !!fallbackData?.addOrderReview?.success;
        submitMessage = fallbackData?.addOrderReview?.message || '';
      } 

      if (submitSuccess) {
        const reviewFetched = await fetchAllReviewsForOrder();
        if (!reviewFetched) {
          return false;
        }

        toast.success(submitMessage || 'Feedback submitted successfully!');
        if (resetOnSuccess) {
          // Keep existing default behavior for current usages.
          const initialRatings: Record<string, number> = {};
          questions.forEach((q) => {
            initialRatings[q.id] = 0;
          });
          formik.resetForm({
            values: {
              questionRatings: initialRatings,
              comments: '',
              mediaFiles: [],
            },
          });
          setMediaFiles([]);
        }
        // Call onSuccess callback if provided
        if (onSuccess) {
          onSuccess();
        }
        return true;
      } else {
        if (isAlreadySubmittedMessage(submitMessage)) {
          const reviewFetched = await fetchAllReviewsForOrder();
          if (!reviewFetched) {
            return false;
          }
          toast.success(submitMessage || 'Review already submitted.');
          if (onSuccess) {
            onSuccess();
          }
          return true;
        }
        toast.error(submitMessage || 'Failed to submit feedback.');
        return false;
      }
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      if (isAlreadySubmittedMessage(error?.message || '')) {
        if (fetchReviewAfterSubmit) {
          try {
            const { data: reviewData } = await getReviewById({
              variables: {
                input: {
                  orderId,
                },
              },
              fetchPolicy: 'network-only',
            });
            if (!reviewData?.getReview?.success) {
              return false;
            }
          } catch (reviewError: any) {
            if (isSchemaMismatchError(reviewError)) {
              setIsNewReviewApiSupported(false);
            }
            return false;
          }
        }
        toast.success(error?.message || 'Review already submitted.');
        if (onSuccess) {
          onSuccess();
        }
        return true;
      }
      toast.error(error.message || 'Failed to submit feedback. Please try again.');
      return false;
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  // Expose submit function via ref
  useImperativeHandle(ref, () => ({
    submitFeedback: async () => {
      // Validate form before submitting
      const errors = await formik.validateForm();
      if (Object.keys(errors).length > 0) {
        formik.setTouched({
          questionRatings: true as any,
          mediaFiles: true as any,
          comments: true,
        });
        return false;
      }
      return handleSubmitFeedback(formik.values);
    },
  }));

  const StarRating = ({
    questionId,
    value,
  }: {
    questionId: string;
    value: number;
  }) => {
    return (
      <div className={styles.starRating}>
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`bi ${star <= value ? 'bi-star-fill' : 'bi-star'}`}
            onClick={() => handleStarClick(questionId, star)}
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

  // Split questions into two columns
  const leftColumnQuestions = questions.filter((_, index) => index % 2 === 0);
  const rightColumnQuestions = questions.filter((_, index) => index % 2 === 1);

  if (questionsLoading) {
    return (
      <div className={styles.ratingSection}>
        <div className={styles.ratingHeader}>
          <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
        </div>
        <div style={{ textAlign: 'center', padding: '20px' }}>Loading questions...</div>
      </div>
    );
  }

  return (
    <div className={styles.ratingSection}>
      <div className={styles.ratingHeader}>
        <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
      </div>

      {questions.length > 0 ? (
        <>
          <div className={styles.ratingQuestions}>
            <div className={styles.ratingColumn}>
              {leftColumnQuestions.map((question) => (
                <div key={question.id} className={styles.ratingQuestion}>
                  <p className={styles.ratingQuestionText}>{question.question}</p>
                  <StarRating questionId={question.id} value={formik.values.questionRatings[question.id] || 0} />
                </div>
              ))}
            </div>
            <div className={styles.ratingColumn}>
              {rightColumnQuestions.map((question) => (
                <div key={question.id} className={styles.ratingQuestion}>
                  <p className={styles.ratingQuestionText}>{question.question}</p>
                  <StarRating questionId={question.id} value={formik.values.questionRatings[question.id] || 0} />
                </div>
              ))}
            </div>
          </div>
          {formik.touched.questionRatings && formik.errors.questionRatings && (
            <div className={styles.errorMessage}>
              {typeof formik.errors.questionRatings === 'string' ? formik.errors.questionRatings : 'At least one rating is required'}
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px', color: '#718096' }}>
          No review questions available.
        </div>
      )}

      <div className={styles.ratingComments}>
        <textarea
          className={styles.commentsTextarea}
          placeholder={commentsPlaceholder}
          value={formik.values.comments}
          onChange={handleCommentChange}
          rows={4}
        />
        {formik.touched.comments && formik.errors.comments && (
          <div className={styles.errorMessage}>
            {formik.errors.comments}
          </div>
        )}
      </div>

      <div className={styles.ratingMedia}>
        <div className={styles.uploadSection}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf,video/mp4"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            disabled={isUploading || mediaFiles.length >= 5}
          />
          <button
            type="button"
            className={styles.uploadButton}
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || mediaFiles.length >= 5}
          >
            <i className="bi bi-cloud-upload" style={{ marginRight: '8px' }}></i>
            Upload Media
          </button>
          <span className={styles.uploadNote}>
            {uploadNoteText}
          </span>
        </div>
        {formik.touched.mediaFiles && formik.errors.mediaFiles && (
          <div className={styles.errorMessage}>
            {typeof formik.errors.mediaFiles === 'string' ? formik.errors.mediaFiles : 'At least one attachment is required'}
          </div>
        )}

        {mediaFiles.length > 0 && (
          <div className={styles.uploadedFiles}>
            {mediaFiles.map((file) => (
              <div key={file.id} className={styles.uploadedFileItem}>
                <span className={styles.fileName}>{file.name}</span>
                <button
                  type="button"
                  className={styles.removeFileButton}
                  onClick={() => handleRemoveFile(file.id)}
                >
                  <i className="bi bi-x"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

SellerRatingSection.displayName = 'SellerRatingSection';

export default SellerRatingSection;

