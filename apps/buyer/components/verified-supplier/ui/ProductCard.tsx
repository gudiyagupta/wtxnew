import React from 'react';
import '../verifiedSupplier.css';

interface ProductCardProps {
  iconSrc: string;
  title: string;
  description: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
  iconSrc,
  title,
  description,
}) => {
  return (
    <div className="feature-card">
      <img src={iconSrc} alt={title} className="img-fluid" />
      <div className="feature-card-content">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
};

export default ProductCard;
