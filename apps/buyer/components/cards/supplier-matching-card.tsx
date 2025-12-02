import React from 'react';
import { Eye, MessageCircle, Store } from 'lucide-react';
import { slugify } from 'apps/buyer/utils/functions';
import Star from 'apps/buyer/components/star/star';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/buyer/assets';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { useRouter } from 'next/navigation';

interface SupplierMatchingCardProps {
  supplier: {
    id?: string;
    _id?: string;
    sellerId: string;
    searchableName?: string;
    name: string;
    unitPrice: string | number;
    unitType?: string;
    discountedPrice?: string | number | null;
    stock: string | number;
    minQuantity?: string | number;
    image: string;
    averageRating?: number | null;
    rating?: number | null;
    match_score?: number;
    sellerDetails?: {
      country?: string | null;
      image?: string | null;
      businessName?: string | null;
      isStoreFrontEnabled?: boolean | null;
      step1Data?: {
        country?: string | null;
        registeredBusinessName?: string | null;
      };
    };
  };
  index: number;
}

const SupplierMatchingCard: React.FC<SupplierMatchingCardProps> = ({ supplier, index }) => {
  const router = useRouter();
  // Helper function to safely convert to number
  const safeNumber = (value: string | number | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    const parsed = parseFloat(String(value));
    return isNaN(parsed) ? 0 : parsed;
  };
  const { convertPrice } = useConvertedPrice();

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

  // Generate storefront URL
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
  const storefrontUrl = supplier?.sellerDetails?.step1Data?.registeredBusinessName
    ? `${baseUrl}/seller-storefront/${slugify(supplier?.sellerDetails?.step1Data?.registeredBusinessName)}?userType=SELLER`
    : '';

  const handleStorefrontClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (storefrontUrl) {
      window.open(storefrontUrl, '_blank', 'noopener,noreferrer');
    } else {
      console.error('No storefront URL generated');
    }
  };

  const handleContactSupplierClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const sellerId = supplier?.sellerId;
    const businessName =
      supplier?.sellerDetails?.step1Data?.registeredBusinessName ||
      supplier?.sellerDetails?.businessName ||
      supplier?.name ||
      '';

    if (!sellerId) {
      console.error('Missing sellerId for supplier');
      return;
    }

    const storagePayload = {
      sellerId,
      name: businessName || 'Supplier',
      image: supplier?.sellerDetails?.image || supplier?.image || null,
    };
    try {
      window.localStorage.setItem('mDetails', JSON.stringify(storagePayload));
    } catch (error) {
      console.warn('Unable to persist contact supplier context:', error);
    }

    window.location.href = '/app/message';
  };

  // Handle view product details click
  const handleViewDetailsClick = () => {
    if (supplier?._id) {
      window.location.href = `/product/${supplier?._id}`;
    } else {
      console.error('No product ID available');
    }
  };

  return (
    <div className="supplier-card" key={index}>
      <div className="supplier-header">
        <div className="supplier-avatar">
          <img src={supplier?.sellerDetails?.image|| NO_IMAGE_AVAILABLE_ICON.src} alt="supplier profile" />
        </div>
        <div className="supplier-info">
          <div className="supplier-name">
            {supplier?.sellerDetails?.step1Data?.registeredBusinessName || 'N/A'}
            {/* <ExternalLink size={14} /> */}
          </div>
          <div className="supplier-location">
            Country: {supplier.sellerDetails?.country || 'N/A'}
          </div>
        </div>
        <div className="match-percentage">
          <span className="match-score">
            {supplier.match_score ? `${supplier.match_score.toFixed(1)}%` : 'N/A'}
          </span>
          <span className="match-label">Match</span>
        </div>
      </div>
      
      <div className="supplier-product">
        <div className="product-image">
          <img src={supplier.image} alt={supplier.name} />
        </div>
        <div className="product-info">
          <div className="product-name">{supplier.name}</div>
          {/* View Storefront button - only shown if isStoreFrontEnabled is true */}
          <div className="d-flex flex-wrap gap-2 mt-2">
            {supplier.sellerDetails?.isStoreFrontEnabled && (
              <button 
                onClick={handleStorefrontClick}
                className='btn btn-dark btn-sm'
              >
                <Store size={14} className='me-2' />
                View Storefront
              </button>
            )}
            <button 
              onClick={handleContactSupplierClick}
              className='btn btn-outline-secondary btn-sm d-flex align-items-center'
            >
              <MessageCircle size={14} className='me-2' />
              Contact Supplier
            </button>
          </div>
          {/* Show rating if available */}
          {(supplier.averageRating || supplier.rating) && (
            <div className="product-rating">
              <Star 
                rating={(supplier.averageRating || supplier.rating) ?? undefined} 
                maxRating={5} 
              />
            </div>
          )}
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
                    {convertPrice(formatPrice(supplier.unitPrice))}
                  </span>
                  <span style={{ color: '#28a745', marginLeft: '8px', fontWeight: 'bold' }}>
                    {convertPrice(formatPrice(supplier.discountedPrice))}
                  </span>
                </>
              ) : (
                convertPrice(formatPrice(supplier.unitPrice))
              )}
              {supplier.unitType && (
                <span style={{ marginLeft: '4px', color: '#666', fontSize: '0.9em' }}>
                  / {supplier.unitType}
                </span>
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
            <span className="spec-label">MOQ:</span>
            <span className="spec-value">
              {supplier.minQuantity ? `${formatStock(supplier.minQuantity)} ${supplier.unitType || 'units'}` : 'N/A'}
            </span>
          </div>
          {/* <div className="spec-item">
            <span className="spec-label">Product ID:</span>
            <span className="spec-value">{supplier.id}</span>
          </div> */}
        </div>
      </div>

      <button className="view-details-btn" onClick={handleViewDetailsClick}>
        <Eye size={16} />
        View Product Details
      </button>
    </div>
  );
};

export default SupplierMatchingCard;
