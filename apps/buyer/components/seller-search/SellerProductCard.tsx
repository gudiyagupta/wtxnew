'use client';

import React from 'react';
import styles from './SellerProductCard.module.css';

interface SellerProductCardProps {
  id: string;
  image: string;
  title: string;
  category: string;
  currentPrice: string;
  originalPrice?: string;
  minOrder: string;
  rating?: number;
  productCategoryName?: string;
  productSubCategoryName?: string;
  onClick?: () => void;
}

export const SellerProductCard: React.FC<SellerProductCardProps> = ({
  image,
  title,
  category,
  currentPrice,
  originalPrice,
  minOrder,
  rating,
  productCategoryName,
  productSubCategoryName,
  onClick,
}) => {
  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.imageWrapper}>
        <img
          src={image || 'https://wtx-cdn.s3.amazonaws.com/img/placeholders/product-placeholder.png'}
          alt={title}
          className={styles.image}
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://wtx-cdn.s3.amazonaws.com/img/placeholders/product-placeholder.png';
          }}
        />
        {rating && (
          <div className={styles.ratingBadge}>
            {rating.toFixed(1)}
            <span className={styles.star}>★</span>
          </div>
        )}
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.category}>{category}</p>
        <div className={styles.priceRow}>
          <span className={styles.currentPrice}>{currentPrice}</span>
        {originalPrice && (
          <span className={styles.originalPrice}>{originalPrice}</span>
        )}
        </div>
        {(productCategoryName || productSubCategoryName) && (
          <div className={styles.categoryInfo}>
            {productCategoryName && <span className={styles.categoryName}>{productCategoryName}</span>}
            {productCategoryName && productSubCategoryName && <span className={styles.categorySeparator}> • </span>}
            {productSubCategoryName && <span className={styles.subCategoryName}>{productSubCategoryName}</span>}
          </div>
        )}
        <p className={styles.minOrder}>{minOrder}</p>
      </div>
    </div>
  );
};

