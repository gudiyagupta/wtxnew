'use client';

import React from 'react';

interface LivestockTradeInformationProps {
  disableForm: boolean;
  formData: any;
  error: any;
  setFormData: any;
  pricePerHeadMax: number;
}

const sanitizePriceInput = (value: string) => {
  let inputValue = value.replace(/[^0-9.]/g, '');
  const decimalCount = inputValue.split('.').length - 1;
  if (decimalCount > 1) {
    return inputValue.substring(0, inputValue.lastIndexOf('.'));
  }
  const decimalIndex = inputValue.indexOf('.');
  if (decimalIndex !== -1 && inputValue.substring(decimalIndex + 1).length > 2) {
    inputValue = inputValue.substring(0, decimalIndex + 3);
  }
  return inputValue;
};

const LivestockTradeInformationComponent: React.FC<LivestockTradeInformationProps> = ({
  disableForm,
  formData,
  error,
  setFormData,
  pricePerHeadMax,
}) => {
  return (
    <div className="trade-grid">
      <div className="trade-field">
        <label className="visually-hidden" htmlFor="livestockMinHeadcountPerOrder">
          Minimum Headcount Per Order
        </label>
        <div className={`trade-input-shell ${formData?.livestockMinHeadcountPerOrder ? 'has-value' : ''}`}>
          <input
            className="trade-input"
            type="number"
            id="livestockMinHeadcountPerOrder"
            name="livestockMinHeadcountPerOrder"
            min="1"
            step="1"
            value={formData?.livestockMinHeadcountPerOrder || ''}
            disabled={disableForm}
            onChange={(e) => {
              const inputValue = e.target.value;
              if (
                inputValue === '' ||
                (parseInt(inputValue, 10) >= 1 && parseInt(inputValue, 10) <= 9999999999)
              ) {
                setFormData((prev: any) => ({
                  ...prev,
                  livestockMinHeadcountPerOrder: inputValue,
                }));
              }
            }}
            onKeyDown={(event) => {
              if (event.key === '.' || event.key === '-') {
                event.preventDefault();
              }
            }}
          />
          <span className="trade-input-label">
            Minimum Headcount Per Order <span className="text-danger">*</span>
          </span>
        </div>
        {error?.livestockMinHeadcountPerOrder && (
          <p className="text-danger">{error.livestockMinHeadcountPerOrder}</p>
        )}
      </div>

      <div className="trade-field">
        <label className="visually-hidden" htmlFor="livestockPricePerHead">
          Price Per Head
        </label>
        <div className={`trade-input-shell ${formData?.livestockPricePerHead ? 'has-value' : ''}`}>
          <input
            className="trade-input"
            type="text"
            id="livestockPricePerHead"
            name="livestockPricePerHead"
            value={formData?.livestockPricePerHead || ''}
            disabled={disableForm}
            onChange={(e) => {
              const inputValue = sanitizePriceInput(e.target.value);
              if (inputValue) {
                const numericValue = Number(inputValue);
                if (!Number.isNaN(numericValue) && numericValue > pricePerHeadMax) {
                  return;
                }
              }
              setFormData((prev: any) => ({
                ...prev,
                livestockPricePerHead: inputValue,
              }));
            }}
          />
          <span className="trade-input-label">
            Price Per Head <span className="text-danger">*</span>
          </span>
        </div>
        {error?.livestockPricePerHead && (
          <p className="text-danger">{error.livestockPricePerHead}</p>
        )}
      </div>

      <div className="trade-field">
        <label className="visually-hidden" htmlFor="livestockDiscountedPricePerHead">
          Discounted Price Per Head
        </label>
        <div className={`trade-input-shell ${formData?.livestockDiscountedPricePerHead ? 'has-value' : ''}`}>
          <input
            className="trade-input"
            type="text"
            id="livestockDiscountedPricePerHead"
            name="livestockDiscountedPricePerHead"
            value={formData?.livestockDiscountedPricePerHead || ''}
            disabled={disableForm}
            onChange={(e) => {
              const inputValue = sanitizePriceInput(e.target.value);
              setFormData((prev: any) => ({
                ...prev,
                livestockDiscountedPricePerHead: inputValue,
              }));
            }}
          />
          <span className="trade-input-label">Discounted Price Per Head (Optional)</span>
        </div>
        {error?.livestockDiscountedPricePerHead && (
          <p className="text-danger">{error.livestockDiscountedPricePerHead}</p>
        )}
      </div>
    </div>
  );
};

export default LivestockTradeInformationComponent;
