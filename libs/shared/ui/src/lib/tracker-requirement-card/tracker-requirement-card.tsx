'use client';

import React from 'react';
import { ContentCard } from '../content-card';
import DynamicInput from '../dynamic-form-fields/DynamicInput';

export interface TrackerRequirementCardProps {
  requiredTrackersOn?: 'per_box' | 'per_pallet';
  onRequiredTrackersOnChange?: (value: 'per_box' | 'per_pallet') => void;
  noOfPallets?: string;
  onNoOfPalletsChange?: (value: string) => void;
  boxesPerPallet?: string;
  onBoxesPerPalletChange?: (value: string) => void;
  trackerPerBox?: string;
  onTrackerPerBoxChange?: (value: string) => void;
  totalTrackersRequired?: string;
  onTotalTrackersRequiredChange?: (value: string) => void;
  trackerCost?: string;
  integrityTrackerRequired?: boolean;
  integrityTrackerMessage?: string;
  inventoryCount?: number;
  onPurchaseTracker?: () => void;
  trackerDetailsError?: string;
  tooltipContent?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const TrackerRequirementCard: React.FC<TrackerRequirementCardProps> = ({
  requiredTrackersOn = 'per_box',
  onRequiredTrackersOnChange,
  noOfPallets = '',
  onNoOfPalletsChange,
  boxesPerPallet = '',
  onBoxesPerPalletChange,
  trackerPerBox = '',
  onTrackerPerBoxChange,
  totalTrackersRequired = '',
  onTotalTrackersRequiredChange,
  trackerCost = '0.00',
  integrityTrackerRequired = true,
  integrityTrackerMessage,
  inventoryCount = 0,
  onPurchaseTracker,
  trackerDetailsError,
  tooltipContent,
  className = '',
  disabled = false,
}) => {
  return (
    <ContentCard
      title={
        <>
          Tracker Requirement
          {tooltipContent && <span style={{ marginLeft: '8px' }}>{tooltipContent}</span>}
        </>
      }
      className={className}
    >
      {!integrityTrackerRequired && (
        <div className="bg-secondary py-1 px-2 rounded text-white mb-3">
          {integrityTrackerMessage || "Buyer has set Integrity Tracker as 'No'. If you add trackers, you will be responsible for the charges."}
        </div>
      )}

      {/* Tracker fields - single responsive row */}
      <div className="d-flex flex-wrap align-items-center" style={{ gap: '12px' }}>
        {/* Required Trackers On */}
        <div className="flex-fill" style={{ minWidth: '180px' }}>
          <label className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
            Required Trackers on
          </label>
          <select
            className="form-select"
            disabled={disabled}
            value={requiredTrackersOn}
            onChange={(e) => onRequiredTrackersOnChange?.(e.target.value as 'per_box' | 'per_pallet')}
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          >
            <option value="per_box">Per Box</option>
            <option value="per_pallet">Per Pallet</option>
          </select>
        </div>

        {/* No of Pallets */}
        <div className="flex-fill" style={{ minWidth: '120px' }}>
          <label htmlFor="noOfPallets" className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
            No of Pallets
          </label>
          <DynamicInput
            name="noOfPallets"
            type="number"
            placeholder="No of Pallets"
            value={noOfPallets}
            onChange={(e) => {
              if (e.target.value.length <= 10) {
                onNoOfPalletsChange?.(e.target.value);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === '.' || event.key === '-') {
                event.preventDefault();
              }
            }}
            disabled={disabled}
            fullWidth
            inputClassName="form-control"
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
        </div>

        {/* Boxes/Pallet */}
        <div className="flex-fill" style={{ minWidth: '120px' }}>
          <label htmlFor="BoxesPerPallet" className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
            Boxes/Pallet
          </label>
          <DynamicInput
            name="BoxesPerPallet"
            type="number"
            placeholder="Boxes/Pallet"
            value={boxesPerPallet}
            onChange={(e) => {
              if (e.target.value.length <= 10) {
                onBoxesPerPalletChange?.(e.target.value);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === '.' || event.key === '-') {
                event.preventDefault();
              }
            }}
            disabled={disabled}
            fullWidth
            inputClassName="form-control"
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
        </div>

        {/* Tracker/Box */}
        <div className="flex-fill" style={{ minWidth: '120px' }}>
          <label htmlFor="TrackerPerPallet" className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
            Tracker/Box
          </label>
          <DynamicInput
            name="TrackerPerPallet"
            type="number"
            placeholder="Tracker/Box"
            value={trackerPerBox}
            onChange={(e) => {
              if (e.target.value.length <= 10) {
                onTrackerPerBoxChange?.(e.target.value);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === '.' || event.key === '-') {
                event.preventDefault();
              }
            }}
            disabled={disabled}
            fullWidth
            inputClassName="form-control"
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
        </div>

        {/* Total Number of Tracker Required */}
        <div className="flex-fill" style={{ minWidth: '220px' }}>
          <label className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
            Total Number of Tracker Required
          </label>
          <DynamicInput
            name="TrackersRequired"
            type="number"
            placeholder="Total Trackers Required"
            value={totalTrackersRequired}
            onChange={(e) => {
              if (e.target.value.length <= 10) {
                onTotalTrackersRequiredChange?.(e.target.value);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === '.' || event.key === '-') {
                event.preventDefault();
              }
            }}
            disabled={disabled}
            fullWidth
            inputClassName="form-control"
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
        </div>

        {/* Cost */}
        <div className="flex-fill" style={{ minWidth: '160px' }}>
          <label className="form-label mb-1" style={{ fontSize: '14px', fontWeight: 500 }}>
            Cost
          </label>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px 16px',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              minWidth: '120px',
              fontSize: '14px',
              fontWeight: 600,
              color: '#111827',
            }}
          >
            ${' '}
            {trackerCost
              ? parseFloat(trackerCost).toFixed(2)
              : '0.00'}
          </div>
        </div>
      </div>

      {/* Inventory banner */}
      <div
        style={{
          marginTop: '16px',
          padding: '10px 16px',
          borderRadius: '8px',
          backgroundColor: '#FFF7D1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          fontSize: '14px',
          color: '#4b5563',
        }}
      >
        <span>{inventoryCount} Trackers available in your inventory</span>
        {onPurchaseTracker && (
          <button
            type="button"
            onClick={onPurchaseTracker}
            disabled={disabled}
            style={{
              border: 'none',
              background: 'transparent',
              padding: 0,
              color: '#0088FF',
              fontWeight: 500,
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.6 : 1,
            }}
          >
            Purchase Tracker
          </button>
        )}
      </div>

      {trackerDetailsError && (
        <p className="text-danger mt-3 mb-0">{trackerDetailsError}</p>
      )}
    </ContentCard>
  );
};

