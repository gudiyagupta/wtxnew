import { NO_IMAGE_AVAILABLE_ICON } from 'apps/buyer/assets';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { formatUnit } from '@wtx/helper';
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
  discountedPrice?: string;
  unitType?: string;
  rating?: number;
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
  discountedPrice,
  unitType,
  rating,
}) => {
  const onClick = (e: React.MouseEvent) => {
    if (!href) return;
    e.preventDefault();
    window.location.href = href;
  };
  const { convertPrice } = useConvertedPrice();
  return (
    <a href={href || '#'} onClick={onClick} className="text-decoration-none text-inherit">
      <div className={`product-tile ${variant}`}>
        <div className="tile-image-wrapper">
          <img
            className="tile-image"
            src={
              image || NO_IMAGE_AVAILABLE_ICON.src
            }
            onError={({ currentTarget }) => {
              (currentTarget as HTMLImageElement).onerror = null;
              (currentTarget as HTMLImageElement).src = NO_IMAGE_AVAILABLE_ICON.src;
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
          
          {/* Rating badge */}
          {rating && rating > 0 && (
            <div 
              className="position-absolute top-0 end-0 m-3"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: 'white',
                padding: '4px 8px',
                fontSize: '12px',
                fontWeight: 'bold',
                borderRadius: '4px'
              }}
            >
              {rating} ★
            </div>
          )}
          
          <div className="tile-title-row mb-3 ">
            <div className="fs-4 text-white mb-3 fw-semibold">{title}</div>
          </div>
          {/* Arrow moved to right bottom */}
          <div className="position-absolute" style={{ bottom: '10px', right: '10px' }}>
            <i className="bi bi-arrow-up-right text-white" style={{ fontSize: '16px' }}></i>
          </div>
        {(subtitle || priceLabel || meta || minOrder) && (
          <div className="tile-info position-absolute bottom-0">
            {subtitle && <div className="tile-subtitle">{subtitle}</div>}
            {meta && <div className="tile-meta">{meta}</div>}
            {priceLabel && (
            <div className='d-flex align-items-center '>
              {
                discountedPrice?
                <>
                <span className='tile-price me-1'>{convertPrice(discountedPrice)}</span>
            <div className="original-price me-1">{convertPrice(priceLabel)} </div>
                </>
                :
                <>
                   <div className="tile-price me-1">{convertPrice(priceLabel)} </div>
                </>
              }
            {/* <span className='tile-price me-1'>{discountedPrice}</span>
            <div className="original-price me-1">{priceLabel} </div> */}
            <span className='text-white price-unit'>Per {formatUnit(unitType)}</span>
            </div>
            )}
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

