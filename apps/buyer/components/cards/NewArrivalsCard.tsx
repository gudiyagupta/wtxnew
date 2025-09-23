import React from 'react';
import './NewArrivalsCard.css';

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
  id,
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
      window.location.href = href;
    }
  };

  return (
    <div className="new-arrivals-card" onClick={handleClick}>
      <div className="card-image-container">
        <img
          src={image || 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'}
          alt={title}
          className="card-image"
          onError={({ currentTarget }) => {
            currentTarget.onerror = null;
            currentTarget.src = 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
          }}
        />
        {rating !== 0 && <div className="rating-badge">
          {rating} ★
        </div>}
      </div>
      
      <div className="card-content" style={{ backgroundColor: cardColor }}>
        <h3 className="card-title">{title}</h3>
        <p className="card-category">{category}</p>
        
     <div className="price-section">
  {currentPrice > 0 ? (
    <>
      <span className="current-price">${currentPrice}</span>
      {originalPrice && (
        <span className="original-price">${originalPrice}</span>
      )}
    </>
  ) : (
    originalPrice && (
      <span className="current-price">${originalPrice}</span>
    )
  )}
  <span className="price-unit">Per {unitType}</span>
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
