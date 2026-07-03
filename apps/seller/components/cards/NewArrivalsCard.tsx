import React from 'react';
import { formatUnit } from '@wtx/helper';
import './NewArrivalsCard.css';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect fill="%23e5e7eb" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="48"%3ENo image%3C/text%3E%3C/svg%3E';

function formatPrice(price: number): string {
  if (price === undefined || price === null || Number.isNaN(Number(price))) return '\u2014';
  return `$${Number(price).toFixed(2)}`;
}

interface NewArrivalsCardProps {
  id: string;
  image: string;
  title: string;
  category?: string;
  currentPrice: number;
  originalPrice?: number;
  minOrder: string;
  rating: number;
  href?: string;
  cardColor?: string;
  unitType?: string;
}

export const NewArrivalsCard: React.FC<NewArrivalsCardProps> = ({
  image,
  title,
  category,
  currentPrice,
  originalPrice,
  minOrder,
  rating,
  href = '#',
  cardColor = '#fff',
  unitType
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (href && href !== '#') {
      window.open(href, '_blank');
    }
  };

  const displayPrice = formatPrice(currentPrice);
  const displayOriginalPrice = originalPrice != null ? formatPrice(originalPrice) : null;
  const displayRating = Math.trunc(Number(rating) || 0);

  return (
    <div className="new-arrivals-card" onClick={handleClick}>
      <div className="card-image-container">
        <img
          src={image || PLACEHOLDER_IMAGE}
          alt={title}
          className="card-image"
          onError={({ currentTarget }) => {
            currentTarget.onerror = null;
            currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        <div className="rating-badge">
          {displayRating} {'\u2605'}
        </div>
      </div>

      <div className="card-content" style={{ backgroundColor: cardColor }}>
        <h3 className="card-title">{title}</h3>
        {category && <p className="card-category">{category}</p>}

        <div className="price-section">
          {currentPrice > 0 ? (
            <>
              <span className="current-price">{displayPrice}</span>
              {displayOriginalPrice && (
                <span className="original-price">{displayOriginalPrice}</span>
              )}
            </>
          ) : (
            displayOriginalPrice && (
              <span className="current-price">{displayOriginalPrice}</span>
            )
          )}
          {unitType && <span className="price-unit">Per {formatUnit(unitType)}</span>}
        </div>

        <div className="card-footer">
          <span className="min-order">{minOrder}</span>
          <i className="bi bi-arrow-up-right expand-icon"></i>
        </div>
      </div>
    </div>
  );
};

export default NewArrivalsCard;
