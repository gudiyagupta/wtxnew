'use client';

import React from 'react';
import ReactCountryFlag from 'react-country-flag';
import styles from './product-search-card.module.css';

export interface ProductSearchCardProps {
  title: string;
  categories?: string[];
  price: number;
  previousPrice?: number | null;
  unit?: string;
  minOrder?: number | string;
  rating?: number | null;
  countryCode?: string;
  image?: string;
  onClick?: () => void;
}

const formatCurrency = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const numericValue = typeof value === 'string' ? parseFloat(value) : value;
  if (Number.isNaN(numericValue)) {
    return null;
  }
  return `$${numericValue.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

export const ProductSearchCard: React.FC<ProductSearchCardProps> = ({
  title,
  categories = [],
  price,
  previousPrice,
  unit,
  minOrder,
  rating,
  countryCode,
  image,
  onClick,
}) => {
  const formattedPrice = formatCurrency(price);
  const formattedPreviousPrice = formatCurrency(previousPrice);
  const minOrderText =
    minOrder !== undefined && minOrder !== null && minOrder !== ''
      ? `Min order - ${minOrder}${unit ? ` ${unit}` : ''}`
      : null;

  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.imageWrapper}>
        <img
          src={
            image ||
            'https://wtx-cdn.s3.amazonaws.com/img/placeholders/product-placeholder.png'
          }
          alt={title}
        />
        {rating ? (
          <span className={styles.ratingBadge}>
            <i className="pi pi-star-fill" style={{ fontSize: '0.75rem' }} />
            {Number(rating).toFixed(1)}
          </span>
        ) : null}
      </div>

      <div className={styles.body}>
        <h5 className={styles.title}>{title}</h5>
        {categories.length > 0 ? (
          <p className={styles.subtitle}>{categories.join(', ')}</p>
        ) : null}

        <div className={styles.priceRow}>
          {formattedPrice ? (
            <span className={styles.price}>
              {formattedPrice}
              {unit ? <span className="notranslate" translate="no">Per {unit}</span> : null}
            </span>
          ) : null}
          {formattedPreviousPrice ? (
            <span className={styles.strikePrice}>{formattedPreviousPrice}</span>
          ) : null}
        </div>

        {minOrderText ? <p className={styles.meta}>{minOrderText}</p> : null}

        <div className={styles.footer}>
          {countryCode ? (
            <span className={styles.flagWrapper}>
              <ReactCountryFlag
                svg
                countryCode={countryCode}
                style={{ width: '1.4em', height: '1.4em' }}
              />
            </span>
          ) : (
            <span />
          )}
          <span className={styles.cta}>View details</span>
        </div>
      </div>
    </div>
  );
};

export default ProductSearchCard;


