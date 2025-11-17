
import React from 'react';
import { useRouter } from 'next/navigation';
import './product-card.css';

interface ProductItem {
  productId: string;
  productName: string;
  productPrice: string;
  productMinQuantity: number;
  productImage?: string;
  sellerId?: string;
  sellerName?: string;
  sellerImage?: string;
}

interface ProductCardProps {
  product: ProductItem;
  onRemove?: () => void;
  isClickable?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onRemove, isClickable = false }) => {
  const router = useRouter();

  const handleViewDetails = () => {
    if (isClickable) {
      // Redirect to seller panel product detail page
      window.location.href = `/app/product/${product.productId}`;
    }
  };

  return (
    <div className="product-card-container">
      <div className="product-card-header">
        <span className="product-card-title">Product Tagged</span>
        {onRemove && (
          <button className="product-card-remove-btn" onClick={onRemove} title="Remove product tag">
            <i className="bi bi-x"></i>
          </button>
        )}
      </div>
      <div className={`product-card-content ${isClickable ? 'cursor-pointer' : ''}`} onClick={handleViewDetails}>
        <img 
          src={product.productImage || 'https://via.placeholder.com/50'} 
          alt={product.productName} 
          className="product-card-image" 
        />
        <div className="product-card-details">
          <p className="product-card-name">{product.productName}</p>
          <p className="product-card-price">Price: ${product.productPrice}</p>
          <p className="product-card-moq">MoQ: {product.productMinQuantity}</p>
        </div>
      </div>
      {isClickable && (
        <div className="product-card-actions">
          <button className="btn btn-sm btn-link p-0" onClick={handleViewDetails}>
            View Details
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCard;