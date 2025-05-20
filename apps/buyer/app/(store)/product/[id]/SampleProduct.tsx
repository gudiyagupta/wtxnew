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
    if(!showSampleDetail){
      localStorage.setItem('itemUnit', sampleCount.toString());
    }
  }

  useEffect(() => {
  setItemTotal(sampleCount * productData?.samplePricePerPiece);
}, [sampleCount, productData]);

  return (
    <>
      <div className="card shadow-sm p-4">
        {/* Sample Price and Get Sample */}
        <div className="d-flex justify-content-between align-items-center mb-3 bg-gray-100 py-3 px-2">
          <div className="text-black">
            <strong>
              <i className="bi bi-box me-1"></i> Sample price:
            </strong>{' '}
            ${productData?.samplePricePerPiece}/{productData?.sampleUnit}
          </div>
          <button
            className="btn btn-outline-dark btn-sm bg-white text-black"
            onClick={handleGetSample}
          >
            Get sample
          </button>
        </div>

        {showSampleDetail && (
          <div>
            {/* Order Sample title */}
            <h5 className="mb-1">Order sample</h5>
            <p className="mb-2 text-muted">
              Maximum order quantity for samples:{' '}
              {productData?.sampleQuantityMax}
              {` `} {productData?.sampleUnit}
            </p>

            {/* Quantity Input */}
            <div className="d-flex align-items-center mb-3">
              <Counter
                price={productData?.samplePricePerPiece}
                count={sampleCount}
                setCount={setSampleCount}
                minQuantity={1}
                disableIncrement={
                  sampleCount === productData?.sampleQuantityMax
                }
              />
            </div>

            {/* Sample Description */}
            <div className="mb-3">
              <label htmlFor="sampleDesc" className="form-label">
                <strong>Sample Description</strong>
              </label>
              <textarea
                id="sampleDesc"
                className="form-control overflow-auto"
                readOnly
                overflow-auto
              >
                {productData?.sampleDescription}
              </textarea>
            </div>

            {/* Price Summary */}
            <div className="mb-3">
              <h6 className="mb-2">Price</h6>
              <div className="d-flex justify-content-between">
                <span>Item subtotal ({sampleCount} items)</span>
                <span key={itemTotal}>${itemTotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Shipping total</span>
                <span>To be negotiated</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold">
                <span>Subtotal</span>
                <span key={itemTotal}>${itemTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* CTA Button */}
            <button
              className="btn bg-orange text-black w-100 fw-bold"
              onClick={() => {
                window.location.href = `/product/${productData?.id}/request-for-quotation?isSampleProduct=true`;
              }}
            >
              Order sample
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default SampleProduct;
