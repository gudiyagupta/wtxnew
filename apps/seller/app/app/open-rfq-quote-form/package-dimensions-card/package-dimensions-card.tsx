'use client';

import React from 'react';
import { ContentCard } from 'libs/shared/ui/src/lib/content-card/content-card';
import DynamicInput from 'libs/shared/ui/src/lib/dynamic-form-fields/DynamicInput';

export interface PackageDimension {
  length: string;
  width: string;
  height: string;
  unit: 'cm' | 'in' | '';
}

export interface PackageWeight {
  noOfboxes: string;
  unit: 'kg' | 'lbs' | '';
}

export interface Package {
  dimension: PackageDimension;
  weight: PackageWeight;
  numberOfBoxes: string;
}

export interface PackageDimensionsCardProps {
  packages: Package[];
  onPackageChange?: (index: number, field: 'dimension' | 'weight' | 'numberOfBoxes', value: any) => void;
  onDimensionChange?: (index: number, key: 'length' | 'width' | 'height' | 'unit', value: string) => void;
  onWeightChange?: (index: number, key: 'noOfboxes' | 'unit', value: string) => void;
  onNumberOfBoxesChange?: (index: number, value: string) => void;
  onAddPackage?: () => void;
  onRemovePackage?: (index: number) => void;
  packageError?: string;
  tooltipContent?: React.ReactNode;
  removeIcon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const PackageDimensionsCard: React.FC<PackageDimensionsCardProps> = ({
  packages,
  onPackageChange,
  onDimensionChange,
  onWeightChange,
  onNumberOfBoxesChange,
  onAddPackage,
  onRemovePackage,
  packageError,
  tooltipContent,
  removeIcon,
  className = '',
  disabled = false,
}) => {
  const getFieldHighlightStyle = (hasError: boolean) => ({
    border: `1px solid ${hasError ? '#dc3545' : '#e5e7eb'}`,
    backgroundColor: hasError ? '#fff5f5' : '#fff',
    color: hasError ? '#dc3545' : undefined,
    borderRadius: '8px',
  });

  const handleDimensionChange = (index: number, field: 'length' | 'width' | 'height' | 'unit', value: string) => {
    if (onDimensionChange) {
      onDimensionChange(index, field, value);
    } else if (onPackageChange) {
      onPackageChange(index, 'dimension', {
        ...packages[index].dimension,
        [field]: value,
      });
    }
  };

  const handleWeightChange = (index: number, field: 'noOfboxes' | 'unit', value: string) => {
    if (onWeightChange) {
      onWeightChange(index, field, value);
    } else if (onPackageChange) {
      onPackageChange(index, 'weight', {
        ...packages[index].weight,
        [field]: value,
      });
    }
  };

  const handleNumberOfBoxesChange = (index: number, value: string) => {
    if (onNumberOfBoxesChange) {
      onNumberOfBoxesChange(index, value);
    } else if (onPackageChange) {
      onPackageChange(index, 'numberOfBoxes', value);
    }
  };

  return (
    <ContentCard
      title={
        <>
          Package Dimensions & Weight
          <span className="text-danger">*</span>
          {tooltipContent && <span style={{ marginLeft: '8px' }}>{tooltipContent}</span>}
        </>
      }
      className={className}
    >
      {packages.map((packageItem, index) => (
        <div
          key={index}
          className="position-relative"
          style={{
            paddingBottom: index < packages.length - 1 ? '24px' : '0',
            marginBottom: index < packages.length - 1 ? '24px' : '0',
            borderBottom: index < packages.length - 1 ? '1px solid #e5e7eb' : 'none',
          }}
        >
          {/* Package Dimensions & Weight - Single Row */}
          <div
            className="d-flex flex-wrap align-items-center"
            style={{ gap: '12px', marginBottom: '8px' }}
          >
            {/* Dimension Unit Dropdown */}
            <select
              className="form-select"
              disabled={disabled}
              style={{
                width: 'auto',
                minWidth: '80px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.dimension.unit
                ),
              }}
              value={packageItem.dimension.unit || ''}
              onChange={(e) => handleDimensionChange(index, 'unit', e.target.value)}
            >
              <option value="">Select</option>
              <option value="cm">CM</option>
              <option value="in">IN</option>
            </select>

            {/* Length Input */}
            <DynamicInput
              name={`length-${index}`}
              type="number"
              placeholder="Length"
              value={packageItem.dimension.length}
              onChange={(e) => {
                if (e.target.value.length <= 10) {
                  handleDimensionChange(index, 'length', e.target.value);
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
                flex: '1 1 120px',
                minWidth: '120px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.dimension.length
                ),
              }}
            />

            {/* Width Input */}
            <DynamicInput
              name={`width-${index}`}
              type="number"
              placeholder="Width"
              value={packageItem.dimension.width}
              onChange={(e) => {
                if (e.target.value.length <= 10) {
                  handleDimensionChange(index, 'width', e.target.value);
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
                flex: '1 1 120px',
                minWidth: '120px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.dimension.width
                ),
              }}
            />

            {/* Height Input */}
            <DynamicInput
              name={`height-${index}`}
              type="number"
              placeholder="Height"
              value={packageItem.dimension.height}
              onChange={(e) => {
                if (e.target.value.length <= 10) {
                  handleDimensionChange(index, 'height', e.target.value);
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
                flex: '1 1 120px',
                minWidth: '120px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.dimension.height
                ),
              }}
            />

            {/* Weight Unit Dropdown */}
            <select
              className="form-select"
              disabled={disabled}
              style={{
                width: 'auto',
                minWidth: '80px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.weight.unit
                ),
              }}
              value={packageItem.weight.unit || ''}
              onChange={(e) => handleWeightChange(index, 'unit', e.target.value)}
            >
              <option value="">Select</option>
              <option value="kg">KG</option>
              <option value="lbs">LBS</option>
            </select>

            {/* Weight Input */}
            <DynamicInput
              name={`weight-${index}`}
              type="number"
              placeholder="Weight"
              value={packageItem.weight.noOfboxes}
              onChange={(e) => {
                if (e.target.value.length <= 10) {
                  handleWeightChange(index, 'noOfboxes', e.target.value);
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
                flex: '1 1 120px',
                minWidth: '120px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.weight.noOfboxes
                ),
              }}
            />

            {/* No. of Box Input */}
            <DynamicInput
              name={`numberOfBoxes-${index}`}
              type="number"
              placeholder="No. of Box"
              value={packageItem.numberOfBoxes}
              onChange={(e) => {
                if (e.target.value.length <= 10) {
                  handleNumberOfBoxesChange(index, e.target.value);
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
                flex: '1 1 120px',
                minWidth: '120px',
                ...getFieldHighlightStyle(
                  !!packageError && !packageItem.numberOfBoxes
                ),
              }}
            />

            {/* Delete icon */}
            {index > 0 && onRemovePackage && (
              <button
                type="button"
                onClick={() => onRemovePackage(index)}
                disabled={disabled}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  marginLeft: 'auto',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {removeIcon || (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="m19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
      ))}

      {/* Add another package link */}
      {onAddPackage && (
        <button
          type="button"
          onClick={onAddPackage}
          disabled={disabled}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            color: '#0088FF',
            fontWeight: 400,
            fontSize: '16px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            marginTop: '12px',
            opacity: disabled ? 0.6 : 1,
          }}
        >
          <span style={{ fontSize: '16px' }}>+</span>
          Add another package
        </button>
      )}

      {packageError && (
        <p className="text-danger mb-0 mt-3">{packageError}</p>
      )}
    </ContentCard>
  );
};

