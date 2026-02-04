'use client';
// third party
import { useEffect, useState } from 'react';
// custom
import { Counter } from 'apps/buyer/components';

interface SampleProductProps {
  productData: any;
}

const SampleProduct: React.FC<SampleProductProps> = ({ productData }) => {
  const [showSampleDetail, setShowSampleDetail] = useState<boolean>(false);
  const [itemTotal, setItemTotal] = useState(0);

  const [sampleCount, setSampleCount] = useState<number>(1);

  // function to handle get sample
  const handleGetSample = () => {
    setShowSampleDetail(!showSampleDetail);
    if (!showSampleDetail) {
      localStorage.setItem('itemUnit', sampleCount.toString());
    }
  };

  useEffect(() => {
    setItemTotal(sampleCount * productData?.samplePricePerPiece);
  }, [sampleCount, productData]);

  return (
    <>
      <div className="card shadow-sm p-4 rounded-4 border" style={{marginTop:"15px"}}>
        {/* Sample Price and Get Sample */}
        <div className="d-flex justify-content-between align-items-center mb-3 bg-light py-3 px-3 rounded-3 border">
          <div className="text-black fw-semibold">
            Sample price: ${productData?.samplePricePerPiece}/{productData?.sampleUnit}
          </div>
          <button
            className="btn btn-outline-secondary btn-sm bg-white text-black px-4"
            onClick={handleGetSample}
          >
            Get sample
          </button>
        </div>

        {showSampleDetail && (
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
                disabled={sampleCount === productData?.sampleQuantityMax}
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

            {/* CTA Button */}
            <div className="d-flex justify-content-end">
              <button
                 className="ask-btn"
                style={{ backgroundColor: '#183B5B' }}
                onClick={() => {
                  window.location.href = `/product/${productData?.id}/request-for-quotation?isSampleProduct=true`;
                }}
              >
                Order sample
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SampleProduct;
