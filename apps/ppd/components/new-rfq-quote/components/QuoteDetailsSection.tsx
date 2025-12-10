import React from 'react';
import { Field, FormikErrors, FormikTouched } from 'formik';
import styles from '../rfq-quote.module.css';

interface QuoteDetailsSectionProps {
  values: {
    productQuotePrice: string;
    estimatedPreparationTime: string;
    totalEstimatedValue: string;
    selectedService: string;
  };
  errors: FormikErrors<{
    productQuotePrice: string;
    estimatedPreparationTime: string;
    totalEstimatedValue: string;
    selectedService: string;
  }>;
  touched: FormikTouched<{
    productQuotePrice?: boolean;
    estimatedPreparationTime?: boolean;
    totalEstimatedValue?: boolean;
    selectedService?: boolean;
  }>;
}

const QuoteDetailsSection: React.FC<QuoteDetailsSectionProps> = ({
  values,
  errors,
  touched,
}) => {
  return (
    <section className={styles.sectionCard}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Post your Quotation</h2>
      </header>

      {/* Quote Price Fields */}
      <div className={styles.inputRow}>
        <div className={styles.specifyItem}>
          <label className={styles.fieldLabel}>
            Product Quote Price ($) <span className={styles.required}>*</span>
          </label>
          {errors.productQuotePrice && touched.productQuotePrice && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠</span>
            <span>
              {typeof errors.productQuotePrice === 'string' ? errors.productQuotePrice : ''}
            </span>
            </div>
          )}
          <Field
            name="productQuotePrice"
            type="number"
            className={styles.inputControl}
            placeholder="Product Quote Price ($)"
          />
        </div>

        <div className={styles.specifyItem}>
          <label className={styles.fieldLabel}>
            Estimated Preparation Time (days) <span className={styles.required}>*</span>
          </label>
          {errors.estimatedPreparationTime && touched.estimatedPreparationTime && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠</span>
            <span>
              {typeof errors.estimatedPreparationTime === 'string'
                ? errors.estimatedPreparationTime
                : ''}
            </span>
            </div>
          )}
          <Field
            name="estimatedPreparationTime"
            type="number"
            className={styles.inputControl}
            placeholder="Estimated Preparation Time (days)"
          />
        </div>

        <div className={styles.specifyItem}>
          <label className={styles.fieldLabel}>
            Total Estimated Value ($) <span className={styles.required}>*</span>
          </label>
          {errors.totalEstimatedValue && touched.totalEstimatedValue && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠</span>
            <span>
              {typeof errors.totalEstimatedValue === 'string' ? errors.totalEstimatedValue : ''}
            </span>
            </div>
          )}
          <Field
            name="totalEstimatedValue"
            type="number"
            className={styles.inputControl}
            placeholder="Total Estimated Value ($)"
          />
        </div>
      </div>


    </section>
  );
};

export default QuoteDetailsSection;
