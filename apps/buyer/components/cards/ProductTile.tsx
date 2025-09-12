import React from 'react';

type Variant = 'largeHero' | 'history' | 'compact';

export interface ProductTileProps {
  id?: string;
  image?: string;
  title: string;
  subtitle?: string;
  priceLabel?: string; // formatted price string
  meta?: string; // e.g., "Vegetables, Tomatoes" or rating
  minOrder?: string; // e.g., "Min order - 5 Ton"
  href?: string; // product link
  variant?: Variant;
}

export const ProductTile: React.FC<ProductTileProps> = ({
  id,
  image,
  title,
  subtitle,
  priceLabel,
  meta,
  minOrder,
  href,
  variant = 'compact',
}) => {
  const onClick = (e: React.MouseEvent) => {
    if (!href) return;
    e.preventDefault();
    window.location.href = href;
  };

  return (
    <a href={href || '#'} onClick={onClick} className="text-decoration-none text-inherit">
      <div className={`product-tile ${variant}`}>
        <div className="tile-image-wrapper">
          <img
            className="tile-image"
            src={
              image ||
              'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
            }
            onError={({ currentTarget }) => {
              (currentTarget as HTMLImageElement).onerror = null;
              (currentTarget as HTMLImageElement).src =
                'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
            }}
            alt={title}
            style={{
              transition: 'transform 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          />
          <div className="tile-gradient" />
          <div className="tile-title-row">
            <div className="tile-title text-white fw-semibold">{title}</div>
          </div>
          {/* Arrow moved to right bottom */}
          <div className="position-absolute" style={{ bottom: '10px', right: '10px' }}>
            <i className="bi bi-arrow-up-right text-white" style={{ fontSize: '16px' }}></i>
          </div>
        {(subtitle || priceLabel || meta || minOrder) && (
          <div className="tile-info position-absolute bottom-0">
            {subtitle && <div className="tile-subtitle">{subtitle}</div>}
            {priceLabel && <div className="tile-price">{priceLabel}</div>}
            {/* {meta && <div className="tile-meta">{meta}</div>} */}
            {minOrder && <div className="tile-meta">{minOrder}</div>}
          </div>
        )}
        </div>
      </div>
    </a>
  );
};

export const ProductTileSkeleton: React.FC<{ variant?: Variant }>= ({ variant = 'compact' }) => {
  return (
    <div className={`product-tile ${variant}`}>
      <div className="tile-image-wrapper skeleton" />
      <div className="tile-info">
        <div className="skeleton-line w-75" />
        <div className="skeleton-line w-50 mt-2" />
      </div>
    </div>
  );
};

export default ProductTile;

