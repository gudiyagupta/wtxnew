'use client';

import { useRef, useState } from 'react';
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
  questions: [string, string, string, string];
}

const FLOW_CONFIG: ReviewFlowConfig[] = [
  {
    key: 'ppdBuyer',
    questions: [
      'Buyer requirement clarity',
      'Buyer communication quality',
      'Easy to work with?',
      'Fair negotiations?',
    ],
  },
  {
    key: 'ppdSeller',
    questions: [
      'Was the raw material quality as expected?',
      'Was the quantity supplied accurate as per agreement?',
      'Was the material received in proper condition?',
      'Was the raw material prepared and packed appropriately for processing?',
    ],
  },
  {
    key: 'ppdGoxDeliveredToPpd',
    questions: [
      'Was the raw material delivered in proper condition to the PPD facility?',
      'Was the delivery completed within the agreed timeframe?',
      'Was the material handled and transported properly?',
      'Was coordination during inbound delivery smooth and responsive?',
    ],
  },
  {
    key: 'ppdGoxDeliveredToBuyer',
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

const createInitialFilesState = (): Record<ReviewFlowKey, File[]> => ({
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
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [ratingsByFlow, setRatingsByFlow] = useState<
    Record<ReviewFlowKey, RatingData>
  >(createInitialRatingsState);
  const [filesByFlow, setFilesByFlow] = useState<Record<ReviewFlowKey, File[]>>(
    createInitialFilesState
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentFlow = FLOW_CONFIG[currentStepIndex];
  const currentFlowKey = currentFlow.key;
  const currentRatings = ratingsByFlow[currentFlowKey];
  const currentFiles = filesByFlow[currentFlowKey];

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
    e: React.ChangeEvent<HTMLTextAreaElement>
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

  const handleNext = () => {
    if (currentStepIndex < FLOW_CONFIG.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
      return;
    }

    // Final submit trigger for full PPD review flow.
    console.log('PPD review submitted:', {
      ratingsByFlow,
      filesByFlow,
    });
  };

  const handleFileUpload = (flowKey: ReviewFlowKey, files: FileList | null) => {
    if (!files || files.length === 0) return;

    const incoming = Array.from(files);
    setFilesByFlow((prev) => ({
      ...prev,
      [flowKey]: [...prev[flowKey], ...incoming].slice(0, 5),
    }));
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
          <button className={styles.giveRatingButton} onClick={handleNext}>
            {isLastStep ? 'Submit' : 'Next'}
          </button>
        </div>
      </div>

      <div className={styles.ratingHeader}>
        <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
      </div>

      <div className={styles.ratingQuestions}>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentFlow.questions[0]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[0]}
              value={currentRatings.responsive}
            />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentFlow.questions[1]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[1]}
              value={currentRatings.productAsDescribed}
            />
          </div>
        </div>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentFlow.questions[2]}</p>
            <StarRating
              flowKey={currentFlowKey}
              category={ratingFieldOrder[2]}
              value={currentRatings.priceFair}
            />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>{currentFlow.questions[3]}</p>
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
          multiple
          accept="image/jpeg,image/jpg,image/png,application/pdf,video/mp4"
          disabled={currentFiles.length >= 5}
        />
        <button
          type="button"
          className={styles.uploadButton}
          onClick={() => fileInputRef.current?.click()}
          disabled={currentFiles.length >= 5}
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
            <div key={`${file.name}-${index}`} className={styles.uploadedFileItem}>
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

