import React from 'react';
import { ExternalLink, Star, Eye } from 'lucide-react';

interface SupplierMatchingCardProps {
  supplier: {
    id: string;
    sellerId: string;
    searchableName: string;
    name: string;
    unitPrice: string | number;
    discountedPrice?: string | number | null;
    stock: string | number;
    image: string;
    averageRating?: number | null;
  };
  index: number;
}

const SupplierMatchingCard: React.FC<SupplierMatchingCardProps> = ({ supplier, index }) => {
  return (
    <div className="supplier-card" key={index}>
      <div className="supplier-header">
        <div className="supplier-avatar">
          <img src={supplier.image} alt={supplier.name} />
        </div>
        <div className="supplier-info">
          <div className="supplier-name">
            {supplier.name}
            <ExternalLink size={14} />
          </div>
          <div className="supplier-location">Location: Supplier Location</div>
        </div>
        <div className="match-percentage">
          <span className="match-score">80%</span>
          <span className="match-label">Match</span>
        </div>
      </div>
      
      <div className="supplier-product">
        <div className="product-image">
          <img src={supplier.image} alt={supplier.name} />
        </div>
        <div className="product-info">
          <div className="product-name">{supplier.name}</div>
          <div className="product-rating">
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={14} className="star-filled" />
              ))}
            </div>
            <span className="rating-text">4.9 (127 reviews)</span>
          </div>
        </div>
      </div>

      <div className="supplier-specs">
        <div className="spec-column">
          <div className="spec-item">
            <span className="spec-label">Price Range:</span>
            <span className="spec-value">${typeof supplier.unitPrice === 'number' ? supplier.unitPrice.toFixed(2) : supplier.unitPrice}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Delivery:</span>
            <span className="spec-value">15-25 days</span>
          </div>
        </div>
        <div className="spec-column">
          <div className="spec-item">
            <span className="spec-label">MOQ:</span>
            <span className="spec-value">5,000 units</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Certifications:</span>
            <span className="spec-value">ISO 9001, OEKO-TEX</span>
          </div>
        </div>
      </div>

      <button className="view-details-btn">
        <Eye size={16} />
        View Product Details
      </button>
    </div>
  );
};

export default SupplierMatchingCard;
