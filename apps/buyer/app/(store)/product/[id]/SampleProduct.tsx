'use client';
// third party
import { useEffect, useState } from 'react';
// custom
import { Counter } from 'apps/buyer/components';

interface SampleProductProps {
  productData: any;
  onChat?: () => void;
}

const SampleProduct: React.FC<SampleProductProps> = ({ productData, onChat }) => {
  const [itemTotal, setItemTotal] = useState(0);
  const [sampleCount, setSampleCount] = useState<number>(1);

  useEffect(() => {
    setItemTotal(sampleCount * productData?.samplePricePerPiece);
  }, [sampleCount, productData]);

  const handleRequestSample = () => {
    localStorage.setItem('itemUnit', sampleCount.toString());
    window.location.href = `/product/${productData?.id}/request-for-quotation?isSampleProduct=true`;
  };

  return (
    <>
      <div className="sample-request-body">
        {/* Sample Price */}
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3 sample-request-header">
          <div className="text-black fw-semibold">
            Sample Price: ${productData?.samplePricePerPiece}/{productData?.sampleUnit}
          </div>
          <div className="ask-btn-group">
            <button
              className="ask-btn"
              style={{ backgroundColor: '#183B5B' }}
              onClick={handleRequestSample}
            >
              Request Sample
            </button>
            {onChat && (
              <div className="quotation-chat-slot quotation-chat-parent">
                <button className="btn btn-outline-primary quotation-chat-btn" onClick={onChat}>
                  <i className="bi bi-chat-dots me-2"></i>
                  Chat Now
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          {/* Order Sample title */}
          <div className="d-flex align-items-center gap-2 mb-3">
            <div className="fw-semibold">Order sample</div>
            <div className="text-muted small">
              (Maximum order quantity for samples: {productData?.sampleQuantityMax}{' '}
              {productData?.sampleUnit})
            </div>
          </div>

          {/* Quantity + Price Summary */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
            <Counter
              count={sampleCount}
              setCount={(value) => {
                if (value === '') {
                  setSampleCount(1);
                  return;
                }
                setSampleCount(Number(value));
              }}
              minQuantity={1}
              maxQuantity={productData?.sampleQuantityMax}
              unitType={productData?.sampleUnit}
            />

            <div className="d-flex align-items-center gap-4 text-muted small">
              <div>
                <div>Item subtotal</div>
                <div className="text-black fw-semibold" key={itemTotal}>
                  ${itemTotal.toFixed(2)}
                </div>
              </div>
              <div className="border-start" style={{ height: '32px' }} />
              <div>
                <div>Shipping total</div>
                <div className="text-black fw-semibold">To be negotiated</div>
              </div>
              <div className="border-start" style={{ height: '32px' }} />
              <div className="text-muted fw-semibold">=</div>
              <div>
                <div>Subtotal</div>
                <div className="text-black fw-semibold" key={itemTotal}>
                  ${itemTotal.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Sample Description */}
          <div className="mb-4">
            <label htmlFor="sampleDesc" className="form-label text-muted">
              Sample description
            </label>
            <div
              id="sampleDesc"
              className="border rounded-3 p-3 bg-white"
              style={{ minHeight: '96px' }}
            >
              {productData?.sampleDescription}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SampleProduct;
