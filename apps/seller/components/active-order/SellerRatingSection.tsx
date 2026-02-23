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

type ReviewStep = 'buyer' | 'delivery';

interface SellerRatingSectionProps {
  buyerCompanyName?: string;
  buyerCompanyAddress?: string;
  buyerCompanyImage?: string;
  deliveryCompanyName?: string;
  deliveryCompanyAddress?: string;
  deliveryCompanyImage?: string;
}

export default function SellerRatingSection({
  buyerCompanyName,
  buyerCompanyAddress,
  buyerCompanyImage,
  deliveryCompanyName,
  deliveryCompanyAddress,
  deliveryCompanyImage,
}: SellerRatingSectionProps) {
  const [reviewStep, setReviewStep] = useState<ReviewStep>('buyer');
  const [buyerRatings, setBuyerRatings] = useState<RatingData>({
    responsive: 0,
    productAsDescribed: 0,
    priceFair: 0,
    packagingProper: 0,
    comments: '',
  });
  const [deliveryRatings, setDeliveryRatings] = useState<RatingData>({
    responsive: 0,
    productAsDescribed: 0,
    priceFair: 0,
    packagingProper: 0,
    comments: '',
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStarClick = (
    category: keyof Omit<RatingData, 'comments'>,
    value: number,
    step: ReviewStep
  ) => {
    const updateState = step === 'buyer' ? setBuyerRatings : setDeliveryRatings;
    updateState((prev) => ({
      ...prev,
      [category]: value,
    }));
  };

  const handleCommentChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    step: ReviewStep
  ) => {
    const updateState = step === 'buyer' ? setBuyerRatings : setDeliveryRatings;
    updateState((prev) => ({
      ...prev,
      comments: e.target.value,
    }));
  };

  const handleNext = () => {
    // Keep existing behavior lightweight and move to next review design.
    console.log('Buyer review captured:', buyerRatings);
    setReviewStep('delivery');
  };

  const handleBack = () => {
    setReviewStep('buyer');
  };

  const handleSubmit = () => {
    // Final submit for the complete seller-side review flow.
    console.log('Review submitted:', {
      buyerReview: buyerRatings,
      deliveryReview: deliveryRatings,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const incomingFiles = Array.from(e.target.files);
    setUploadedFiles((prev) => [...prev, ...incomingFiles].slice(0, 5));
    // Allow selecting same file again.
    e.target.value = '';
  };

  const currentCompanyName =
    reviewStep === 'buyer'
      ? buyerCompanyName || 'Buyer Company Pvt. LTD'
      : deliveryCompanyName || 'Transport Company';
  const currentCompanyAddress =
    reviewStep === 'buyer'
      ? buyerCompanyAddress || 'N/A'
      : deliveryCompanyAddress || 'N/A';
  const currentCompanyImage =
    reviewStep === 'buyer' ? buyerCompanyImage : deliveryCompanyImage;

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
              cursor: 'pointer',
              marginRight: '4px',
              transition: 'color 0.2s ease',
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div className={styles.ratingSection}>
      <div className={styles.companyHeader}>
        <div className={styles.companyInfo}>
          <div className={styles.companyLogo}>
            {currentCompanyImage ? (
              <img src={currentCompanyImage} alt={currentCompanyName} />
            ) : (
              <span className={styles.companyLogoFallback}>WTX</span>
            )}
          </div>
          <div className={styles.companyText}>
            <div className={styles.companyName}>{currentCompanyName}</div>
            <div className={styles.companyAddress}>{currentCompanyAddress}</div>
          </div>
        </div>
        <div className={styles.ratingButtons}>
          {reviewStep === 'delivery' && (
            <button className={styles.noThanksButton} onClick={handleBack}>
              Back
            </button>
          )}
          <button
            className={styles.giveRatingButton}
            onClick={reviewStep === 'buyer' ? handleNext : handleSubmit}
          >
            {reviewStep === 'buyer' ? 'Next' : 'Submit'}
          </button>
        </div>
      </div>
      <div className={styles.ratingHeader}>
        <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
      </div>

      <div className={styles.ratingQuestions}>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>
              {reviewStep === 'buyer'
                ? 'Preparedness of buyer during pickup?'
                : 'Was the driver polite and responsive?'}
            </p>
            <StarRating
              category="responsive"
              value={
                reviewStep === 'buyer'
                  ? buyerRatings.responsive
                  : deliveryRatings.responsive
              }
              step={reviewStep}
            />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>
              {reviewStep === 'buyer'
                ? 'Buyer communication quality?'
                : 'Was the delivery on time?'}
            </p>
            <StarRating
              category="productAsDescribed"
              value={
                reviewStep === 'buyer'
                  ? buyerRatings.productAsDescribed
                  : deliveryRatings.productAsDescribed
              }
              step={reviewStep}
            />
          </div>
        </div>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>
              {reviewStep === 'buyer'
                ? 'Was the loading process smooth?'
                : 'Was the packaging handled properly?'}
            </p>
            <StarRating
              category="priceFair"
              value={
                reviewStep === 'buyer'
                  ? buyerRatings.priceFair
                  : deliveryRatings.priceFair
              }
              step={reviewStep}
            />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>
              {reviewStep === 'buyer'
                ? 'Buyer provided accurate shipment details?'
                : 'Was the overall service worth the price?'}
            </p>
            <StarRating
              category="packagingProper"
              value={
                reviewStep === 'buyer'
                  ? buyerRatings.packagingProper
                  : deliveryRatings.packagingProper
              }
              step={reviewStep}
            />
          </div>
        </div>
      </div>

      <div className={styles.ratingComments}>
        <textarea
          className={styles.commentsTextarea}
          placeholder="Type your Comments (optional)"
          value={
            reviewStep === 'buyer' ? buyerRatings.comments : deliveryRatings.comments
          }
          onChange={(e) => handleCommentChange(e, reviewStep)}
          rows={4}
        />
      </div>

      <div className={styles.uploadRow}>
        <input
          ref={fileInputRef}
          type="file"
          className={styles.hiddenInput}
          onChange={handleFileUpload}
          multiple
          accept="image/jpeg,image/jpg,image/png,application/pdf,video/mp4"
          disabled={uploadedFiles.length >= 5}
        />
        <button
          type="button"
          className={styles.uploadButton}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadedFiles.length >= 5}
        >
          <i className="bi bi-cloud-upload" style={{ marginRight: '8px' }}></i>
          Upload Media
        </button>
        <span className={styles.uploadNote}>
          Attach any supporting document (optional) Note your can upload maximum 5 document
        </span>
      </div>
      {uploadedFiles.length > 0 && (
        <div className={styles.uploadedFiles}>
          {uploadedFiles.map((file, index) => (
            <span key={`${file.name}-${index}`} className={styles.uploadedFileName}>
              {file.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

