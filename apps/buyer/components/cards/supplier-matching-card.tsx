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
  // Debug log to verify data is being passed correctly
  console.log('SupplierMatchingCard received data:', supplier);

  // Helper function to safely convert to number
  const safeNumber = (value: string | number | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    const parsed = parseFloat(String(value));
    return isNaN(parsed) ? 0 : parsed;
  };

  // Helper function to format price
  const formatPrice = (price: string | number | null | undefined): string => {
    const numPrice = safeNumber(price);
    return numPrice > 0 ? `$${numPrice.toFixed(2)}` : 'N/A';
  };

  // Helper function to format stock
  const formatStock = (stock: string | number | null | undefined): string => {
    const numStock = safeNumber(stock);
    return numStock > 0 ? numStock.toLocaleString() : 'N/A';
  };

  // Calculate if there's a discount
  const unitPrice = safeNumber(supplier.unitPrice);
  const discountedPrice = safeNumber(supplier.discountedPrice);
  const hasDiscount = discountedPrice > 0 && discountedPrice < unitPrice;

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
          <div className="supplier-location">Seller ID: {supplier.sellerId}</div>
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
            <span className="rating-text">
              {supplier.averageRating ? `${supplier.averageRating} (reviews)` : 'No ratings yet'}
            </span>
          </div>
        </div>
      </div>

      <div className="supplier-specs">
        <div className="spec-column">
          <div className="spec-item">
            <span className="spec-label">Unit Price:</span>
            <span className="spec-value">
              {hasDiscount ? (
                <>
                  <span style={{ textDecoration: 'line-through', color: '#666' }}>
                    {formatPrice(supplier.unitPrice)}
                  </span>
                  <span style={{ color: '#28a745', marginLeft: '8px', fontWeight: 'bold' }}>
                    {formatPrice(supplier.discountedPrice)}
                  </span>
                </>
              ) : (
                formatPrice(supplier.unitPrice)
              )}
            </span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Stock Available:</span>
            <span className="spec-value">{formatStock(supplier.stock)} units</span>
          </div>
        </div>
        <div className="spec-column">
          <div className="spec-item">
            <span className="spec-label">Product ID:</span>
            <span className="spec-value">{supplier.id}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Searchable Name:</span>
            <span className="spec-value">{supplier.searchableName}</span>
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
