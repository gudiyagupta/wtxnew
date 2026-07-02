'use client';

import React from 'react';

interface LivestockLogisticsInformationProps {
  disableForm: boolean;
  formData: any;
  error: any;
  setFormData: any;
}

const LivestockLogisticsInformationComponent: React.FC<
  LivestockLogisticsInformationProps
> = ({ disableForm, formData, error, setFormData }) => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  const pickupStartDate = formData?.livestockPickupStartDate || '';
  const pickupEndDate = formData?.livestockPickupEndDate || '';
  const specialInstructions = formData?.livestockSpecialHandlingInstructions || '';

  return (
    <div className="card product-card logistics-card">
      <div className="logistics-card__header">
        <h4>Logistics Information</h4>
      </div>

      <div className="pi-grid-two mt-2">
        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            Expected Pickup Window Start Date <span className="text-danger">*</span>
          </label>
          <input
            className="form-control pi-input"
            type="date"
            value={pickupStartDate}
            min={today}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                livestockPickupStartDate: e.target.value,
              }));
            }}
            disabled={disableForm}
          />
          {error?.livestockPickupStartDate && (
            <p className="text-danger mt-2 mb-0">{error.livestockPickupStartDate}</p>
          )}
        </div>

        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            Expected Pickup Window End Date <span className="text-danger">*</span>
          </label>
          <input
            className="form-control pi-input"
            type="date"
            value={pickupEndDate}
            min={pickupStartDate || today}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                livestockPickupEndDate: e.target.value,
              }));
            }}
            disabled={disableForm}
          />
          {error?.livestockPickupEndDate && (
            <p className="text-danger mt-2 mb-0">{error.livestockPickupEndDate}</p>
          )}
        </div>
      </div>

      <div className="pi-grid-two mt-4">
        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            LOADING FACILITY AVAILABLE <span className="text-danger">*</span>
          </label>
          <div className="d-flex gap-4 pt-1">
            {['Yes', 'No'].map((option) => (
              <div className="form-check form-check-inline mb-0" key={option}>
                <input
                  className="form-check-input"
                  type="radio"
                  name="livestockLoadingFacilityAvailable"
                  id={`livestockLoadingFacilityAvailable-${option}`}
                  value={option}
                  checked={formData?.livestockLoadingFacilityAvailable === option}
                  onChange={(e) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      livestockLoadingFacilityAvailable: e.target.value,
                    }));
                  }}
                  disabled={disableForm}
                />
                <label
                  className="form-check-label"
                  htmlFor={`livestockLoadingFacilityAvailable-${option}`}
                >
                  {option}
                </label>
              </div>
            ))}
          </div>
          {error?.livestockLoadingFacilityAvailable && (
            <p className="text-danger mt-2 mb-0">
              {error.livestockLoadingFacilityAvailable}
            </p>
          )}
        </div>

        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            HOLDING PEN AVAILABLE (Optional)
          </label>
          <div className="d-flex gap-4 pt-1">
            {['Yes', 'No'].map((option) => (
              <div className="form-check form-check-inline mb-0" key={option}>
                <input
                  className="form-check-input"
                  type="radio"
                  name="livestockHoldingPenAvailable"
                  id={`livestockHoldingPenAvailable-${option}`}
                  value={option}
                  checked={formData?.livestockHoldingPenAvailable === option}
                  onChange={(e) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      livestockHoldingPenAvailable: e.target.value,
                    }));
                  }}
                  disabled={disableForm}
                />
                <label
                  className="form-check-label"
                  htmlFor={`livestockHoldingPenAvailable-${option}`}
                >
                  {option}
                </label>
              </div>
            ))}
          </div>
          {error?.livestockHoldingPenAvailable && (
            <p className="text-danger mt-2 mb-0">
              {error.livestockHoldingPenAvailable}
            </p>
          )}
        </div>
      </div>

      <div className="mt-2">
        <div className="form-group pb-3 mb-0">
          <label className="form-label">Special Handling Instructions</label>
          <textarea
            className="form-control"
            rows={4}
            maxLength={1000}
            value={specialInstructions}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                livestockSpecialHandlingInstructions: e.target.value,
              }));
            }}
            disabled={disableForm}
          />
          {error?.livestockSpecialHandlingInstructions && (
            <p className="text-danger mt-2 mb-0">
              {error.livestockSpecialHandlingInstructions}
            </p>
          )}
          {specialInstructions.length > 0 && (
            <p className="trade-upload-hint mb-0">{specialInstructions.length}/1000</p>
          )}
        </div>
      </div>

      <div className="mt-3">
        <div className="form-check">
          <input
            className="form-check-input"
            type="checkbox"
            id="livestockHealthStatusConfirmation"
            checked={!!formData?.livestockHealthStatusConfirmation}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                livestockHealthStatusConfirmation: e.target.checked,
              }));
            }}
            disabled={disableForm}
          />
          <label className="form-check-label" htmlFor="livestockHealthStatusConfirmation">
            I confirm that all animals in this listing share the same health status and certificate coverage.
          </label>
        </div>
        {error?.livestockHealthStatusConfirmation && (
          <p className="text-danger mt-2 mb-0">
            {error.livestockHealthStatusConfirmation}
          </p>
        )}
      </div>
    </div>
  );
};

export default LivestockLogisticsInformationComponent;
