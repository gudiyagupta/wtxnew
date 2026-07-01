/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';
import React from 'react';
import { formatUnit } from '@wtx/helper';
import toast, { Toaster } from 'react-hot-toast';
import { FaMinus, FaPlus } from 'react-icons/fa6';

type CounterProps = {
  count: number | string;
  setCount: (value: number | string) => void;
  minQuantity?: number;
  maxQuantity?: number;
  unitType?: string;
  disabled?: boolean;
  hideUnitLabel?: boolean;
  formatValue?: (value: number | string) => string;
};

const Counter = ({
  count,
  setCount,
  minQuantity = 0,
  maxQuantity = Number.MAX_SAFE_INTEGER,
  unitType = 'Ton',
  disabled = false,
  hideUnitLabel = false,
  formatValue,
}: CounterProps) => {
  const displayValue = formatValue ? formatValue(count) : count;

  const toIntOrNaN = (value: number | string) => {
    if (typeof value === 'number') return value;
    if (value === '') return NaN;
    return parseInt(value, 10);
  };

  const handleIncrement = () => {
    if (disabled) return;
    const newCount = (Number(count) || 0) + 1;
    if (newCount > maxQuantity) {
      toast.error(`Maximum order quantity is ${maxQuantity.toLocaleString()} ${formatUnit(unitType)}`);
      setCount(maxQuantity);
      return;
    }
    setCount(newCount);
  };

  const handleDecrement = () => {
    if (disabled) return;
    const numericCount = Number(count) || 0;
    if (numericCount > minQuantity) {
      const newCount = numericCount - 1;
      setCount(newCount);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (newValue === '') {
      setCount('');
      return;
    }
    const parsedValue = parseInt(newValue, 10);
    if (isNaN(parsedValue)) {
      setCount('');
      return;
    }
    if (parsedValue > maxQuantity) {
      toast.error(`Maximum order quantity is ${maxQuantity.toLocaleString()} ${formatUnit(unitType)}`);
      setCount(maxQuantity);
      return;
    }
    setCount(parsedValue);
  };

  const handleBlur = () => {
    const num = toIntOrNaN(count);
    if (isNaN(num) || num < minQuantity) {
      toast.error(`Minimum order quantity is ${minQuantity} ${formatUnit(unitType)}`);
      setCount(minQuantity);
      return;
    }
    if (num > maxQuantity) {
      toast.error(`Maximum order quantity is ${maxQuantity.toLocaleString()} ${formatUnit(unitType)}`);
      setCount(maxQuantity);
    }
  };

  return (
    <>
      <div className={`counter-container ${disabled ? 'disabled' : ''}`}>
        {/* Left Side: Minus Button */}
        <button 
            type="button" 
            onClick={handleDecrement} 
            className="counter-btn"
            disabled={(Number(count) || 0) <= minQuantity}
        >
          <FaMinus size={14} />
        </button>

        {/* Center: Input and Unit Label Grouped */}
        <div className="input-wrapper">
          <input
            type="text"
            inputMode="numeric"
            value={displayValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="counter-input"
            // Dynamic width ensures the number and text stay centered together
            style={{ width: `${String(displayValue ?? '').length || 1}ch` }}
          />
          {!hideUnitLabel && (
            <span className="unit-label" title={formatUnit(unitType)}>
              {formatUnit(unitType)}
            </span>
          )}
        </div>

        {/* Right Side: Plus Button */}
        <button 
            type="button" 
            onClick={handleIncrement} 
            className="counter-btn"
            disabled={(Number(count) || 0) >= maxQuantity}
        >
          <FaPlus size={14} />
        </button>
      </div>
      <Toaster />
    </>
  );
};

export default Counter;
