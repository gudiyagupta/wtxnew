'use client';

import React, { useState, useEffect, useRef } from 'react';
import DynamicInput from '../dynamic-form-fields/DynamicInput';

export interface ProductOption {
  id: string;
  label: string;
  value: string;
  [key: string]: any;
}

export interface ProductDetails {
  productName?: string;
  image?: string;
  rating?: number;
  ratingValue?: number;
  farmName?: string;
  stock?: number;
  unitType?: string;
  productType?: string;
  attributes?: {
    hsnCode?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface ConnectedProductSummary {
  productName?: string;
  farmName?: string;
  requestedQuantity?: string | number;
  availableQuantity?: string | number;
  unitLabel?: string;
  image?: string;
  rating?: number;
}

export interface QuotationFormCardProps {
  productQuotePrice?: string;
  onProductQuotePriceChange?: (value: string) => void;
  estimatedPreparationTime?: string;
  onEstimatedPreparationTimeChange?: (value: string) => void;
  totalEstimatedValue?: string;
  onTotalEstimatedValueChange?: (value: string) => void;
  productQuotePriceError?: string;
  productQuotePriceTouched?: boolean;
  estimatedPreparationTimeError?: string;
  estimatedPreparationTimeTouched?: boolean;
  totalEstimatedValueError?: string;
  totalEstimatedValueTouched?: boolean;
  productId?: string;
  productList?: ProductOption[];
  onProductSelect?: (product: ProductOption | null) => void;
  productError?: string;
  productTouched?: boolean;
  productDetails?: ProductDetails;
  onRemoveProduct?: (() => void) | null;
  hsnCode?: string;
  category?: string;
  subCategory?: string;
  className?: string;
  disabled?: boolean;
  // For custom product select component (e.g., react-select)
  productSelectComponent?: React.ReactNode;
  showConnectedProductSummary?: boolean;
  connectedProductSummary?: ConnectedProductSummary;
  productQuotePricePlaceholder?: string;
  totalEstimatedValueReadOnly?: boolean;
  restrictPriceToTwoDecimals?: boolean;
}

export const QuotationFormCard: React.FC<QuotationFormCardProps> = ({
  productQuotePrice = '',
  onProductQuotePriceChange,
  estimatedPreparationTime = '',
  onEstimatedPreparationTimeChange,
  totalEstimatedValue = '',
  onTotalEstimatedValueChange,
  productQuotePriceError,
  productQuotePriceTouched,
  estimatedPreparationTimeError,
  estimatedPreparationTimeTouched,
  totalEstimatedValueError,
  totalEstimatedValueTouched,
  productId,
  productList = [],
  onProductSelect,
  productError,
  productTouched,
  productDetails,
  onRemoveProduct,
  hsnCode,
  category,
  subCategory,
  className = '',
  disabled = false,
  productSelectComponent,
  showConnectedProductSummary = false,
  connectedProductSummary,
  productQuotePricePlaceholder = 'Product Quote Price ($)*',
  totalEstimatedValueReadOnly = false,
  restrictPriceToTwoDecimals = false,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const unitLabel =
    connectedProductSummary?.unitLabel?.trim() || 'Head';
    const productQuotePriceHasError =
    !!productQuotePriceError && !!productQuotePriceTouched;
  const estimatedPreparationTimeHasError =
    !!estimatedPreparationTimeError && !!estimatedPreparationTimeTouched;
  const totalEstimatedValueHasError =
    !!totalEstimatedValueError && !!totalEstimatedValueTouched;

  const getHighlightedInputStyle = (hasError: boolean) => ({
    border: `1px solid ${hasError ? '#dc3545' : '#e5e7eb'}`,
    backgroundColor: hasError ? '#fff5f5' : '#fff',
    color: hasError ? '#dc3545' : undefined,
    borderRadius: '8px',
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleRemove = () => {
    onRemoveProduct?.();
    setIsDropdownOpen(false);
  };

  return (
    <div
      style={{
        border: '4px solid #E6E6E8',
        borderRadius: '15px',
        background: '#F3F5F7',
        fontFamily: "'DM Sans', sans-serif",
        marginTop: '16px',
        marginBottom: '16px',
      }}
      className={className}
    >
      {/* Card Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: '20px',
            fontWeight: 700,
            color: '#404040',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          Post your Quotation
        </h3>
      </div>

      {/* Card Body */}
      <div
        style={{
          padding: '16px 20px',
          background: '#F3F5F7',
          borderRadius: '15px',
        }}
      >
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            {/* Three Input Fields - Arranged Horizontally */}
            <div className="row mb-3">
              <div className="col-12 col-md-4 mb-3 mb-md-0">
                <DynamicInput
                  name="productQuotePrice"
                  type="number"
                  placeholder={productQuotePricePlaceholder}
                  value={productQuotePrice}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (
                      !restrictPriceToTwoDecimals ||
                      value === '' ||
                      /^\d*\.?\d{0,2}$/.test(value)
                    ) {
                      onProductQuotePriceChange?.(value);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (
                      event.key === '-' ||
                      event.key === '+' ||
                      event.key === 'e' ||
                      event.key === 'E'
                    ) {
                      event.preventDefault();
                    }
                  }}
                  disabled={disabled}
                  fullWidth
                  showError={!!productQuotePriceError && !!productQuotePriceTouched}
                  errorMessage={productQuotePriceError}
                  inputClassName="form-control custom-input placeholder-dark"
                  style={getHighlightedInputStyle(productQuotePriceHasError)}
                />
              </div>
              <div className="col-12 col-md-4 mb-3 mb-md-0">
                <DynamicInput
                  name="estimatedPreparationTime"
                  type="number"
                  placeholder="Estimated Preparation Time (days)*"
                  value={estimatedPreparationTime}
                  onChange={(e) => {
                    if (e?.target?.value?.length <= 3) {
                      onEstimatedPreparationTimeChange?.(e.target.value);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === '.' || event.key === '-') {
                      event.preventDefault();
                    }
                  }}
                  disabled={disabled}
                  fullWidth
                  showError={!!estimatedPreparationTimeError && !!estimatedPreparationTimeTouched}
                  errorMessage={estimatedPreparationTimeError}
                  inputClassName="form-control custom-input placeholder-dark"
                  style={getHighlightedInputStyle(estimatedPreparationTimeHasError)}
                />
              </div>
              <div className="col-12 col-md-4">
                <DynamicInput
                  name="estimatedInvoiceAmount"
                  type="number"
                  placeholder="Total Estimated Value ($)*"
                  value={totalEstimatedValue}
                  onChange={(e) => {
                    if (!totalEstimatedValueReadOnly) {
                      onTotalEstimatedValueChange?.(e.target.value);
                    }
                  }}
                  disabled={disabled || totalEstimatedValueReadOnly}
                  fullWidth
                  showError={!!totalEstimatedValueError && !!totalEstimatedValueTouched}
                  errorMessage={totalEstimatedValueError}
                  inputClassName="form-control custom-input placeholder-dark"
                  style={getHighlightedInputStyle(totalEstimatedValueHasError)}
                />
              </div>
            </div>

            {/* Select Product Dropdown */}
            {!showConnectedProductSummary && (
              <div className="row mb-3">
                <div className="col-md-12">
                  {productSelectComponent || (
                    <select
                      className="form-select placeholder-dark"
                      disabled={disabled}
                      value={productId || ''}
                      onChange={(e) => {
                        const selectedProduct = productList.find((p) => p.id === e.target.value);
                        onProductSelect?.(selectedProduct || null);
                      }}
                      style={{
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        color: 'black'
                      }}
                    >
                      <option value="" style={{ color: 'black' }}>Select Product</option>
                      {productList.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.label || product.value}
                        </option>
                      ))}
                    </select>
                  )}
                  {productError && productTouched && (
                    <p className="text-danger mt-1 mb-0">{productError}</p>
                  )}
                </div>
              </div>
            )}

            {showConnectedProductSummary && connectedProductSummary && (
              <div className="row mb-4">
                <div className="col-12">
                  <div
                    style={{
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '14px',
                    }}
                  >
                    <option value="" style={{ color: 'black' }}>Select Product</option>
                    {productList.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.label || product.value}
                      </option>
                    ))}
                  </select>
                )}
                {productError && productTouched && (
                  <p className="text-danger mt-1 mb-0">{productError}</p>
                )}
                {productList.length === 0 && !productSelectComponent && (
                  <div className="text-center py-3">
                    <div style={{ marginBottom: '8px' }}>
                      <svg
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#9ca3af"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ margin: '0 auto' }}
                      >
                        {connectedProductSummary.image ? (
                          <img
                            src={connectedProductSummary.image}
                            alt="Product"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              backgroundColor: '#e5e7eb',
                            }}
                          />
                        )}
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '14px',
                            fontWeight: 700,
                            color: '#111827',
                            lineHeight: '1.3',
                          }}
                        >
                          {connectedProductSummary.productName || 'N/A'}
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            lineHeight: '1.3',
                            marginTop: '2px',
                          }}
                        >
                          {connectedProductSummary.farmName || 'N/A'}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '11px', color: '#6b7280' }}>Requested</div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>
                          {(connectedProductSummary.requestedQuantity ?? 0)} {unitLabel}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '11px', color: '#6b7280' }}>Available</div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#16a34a' }}>
                          {(connectedProductSummary.availableQuantity ?? 0)} {unitLabel}
                        </div>
                      </div>
                      {typeof connectedProductSummary.rating === 'number' &&
                        connectedProductSummary.rating > 0 && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              backgroundColor: '#fff',
                              border: '1px solid #e5e7eb',
                              padding: '5px 10px',
                              borderRadius: '8px',
                              fontSize: '13px',
                              fontWeight: 600,
                              color: '#111827',
                            }}
                          >
                            <span>{connectedProductSummary.rating.toFixed(1)}</span>
                            <span style={{ fontSize: '14px', lineHeight: 1 }}>*</span>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Product Card - New Design */}
            {!showConnectedProductSummary && productId && productDetails && (
              <div className="row mb-4">
                <div className="col-12">
                  <div
                    style={{
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb',
                      padding: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      position: 'relative',
                    }}
                  >
                    {/* Product Image - Larger Square */}
                    <div
                      style={{
                        width: '50px',
                        height: '46px',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '8px',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {productDetails.image ? (
                        <img
                          src={productDetails.image}
                          alt="Product"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: '#e5e7eb',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#9ca3af',
                            fontSize: '24px',
                          }}
                        >
                          📦
                        </div>
                      )}
                    </div>

                    {/* Product Info Section */}
                    <div
                      style={{
                        flex: '1 1 auto',
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      {/* Product Name - Bold */}
                      <div
                        style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: '#404040',
                          lineHeight: '1.4',
                        }}
                      >
                        {productDetails.productName || 'N/A'}
                      </div>

                      {/* Product Details - HSN Code, Category, SubCategory */}
                      <div
                        style={{
                          fontSize: '16px',
                          color: '#404040',
                          fontWeight: 400,
                          lineHeight: '1.4',
                        }}
                      >
                        {[hsnCode, category, subCategory].filter(Boolean).join(', ') || 'N/A'}
                      </div>
                    </div>

                    {/* Right Section - Rating and Actions */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        flexShrink: 0,
                      }}
                    >
                      {/* Rating Badge - Only show if rating > 0 */}
                      {(() => {
                        const ratingValue = Number(productDetails.rating || productDetails.ratingValue || 0);
                        return ratingValue > 0 ? (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              backgroundColor: '#fff',
                              border: '1px solid #e5e7eb',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: 600,
                              color: '#111827',
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                            }}
                          >
                            <span>
                              {ratingValue.toFixed(1)}
                            </span>
                            <span style={{ color: '#000', fontSize: '16px', lineHeight: '1' }}>★</span>
                          </div>
                        ) : null;
                      })()}

                      {/* Three Dots Menu Icon with Dropdown */}
                      {onRemoveProduct && (
                        <div style={{ position: 'relative' }} ref={dropdownRef}>
                          <button
                            type="button"
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            disabled={disabled}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: disabled ? 'not-allowed' : 'pointer',
                              padding: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#6b7280',
                              fontSize: '20px',
                            }}
                          >
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                          {isDropdownOpen && (
                            <div
                              style={{
                                position: 'absolute',
                                top: '100%',
                                right: 0,
                                marginTop: '8px',
                                background: '#fff',
                                border: '1px solid #D7D7D7',
                                borderRadius: '8px',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                zIndex: 1050,
                                minWidth: '160px',
                              }}
                            >
                              <button
                                type="button"
                                onClick={handleRemove}
                                disabled={disabled}
                                style={{
                                  width: '100%',
                                  padding: '12px 16px',
                                  border: 'none',
                                  background: 'transparent',
                                  textAlign: 'left',
                                  cursor: disabled ? 'not-allowed' : 'pointer',
                                  fontSize: '14px',
                                  color: '#404040',
                                }}
                                onMouseEnter={(e) => {
                                  if (!disabled) {
                                    e.currentTarget.style.background = '#f9fafb';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = 'transparent';
                                }}
                              >
                                Remove Product
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

