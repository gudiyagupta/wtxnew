/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';
import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { FaMinus, FaPlus } from 'react-icons/fa6';

const Counter = ({
  count,
  setCount,
  minQuantity = 0,
  unitType = 'Ton',
  disabled = false,
}: any) => {
    
  const handleIncrement = () => {
    if (disabled) return;
    const newCount = (Number(count) || 0) + 1;
    setCount(newCount);
  };

  const handleDecrement = () => {
    if (disabled) return;
    if (count > minQuantity) {
      const newCount = count - 1;
      setCount(newCount);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setCount(newValue === '' ? '' : parseInt(newValue, 10));
  };

  const handleBlur = () => {
    const num = parseInt(count, 10);
    if (isNaN(num) || num < minQuantity) {
      toast.error(`Minimum order quantity is ${minQuantity} ${unitType}`);
      setCount(minQuantity);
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
            disabled={count <= minQuantity}
        >
          <FaMinus size={14} />
        </button>

        {/* Center: Input and Unit Label Grouped */}
        <div className="input-wrapper">
          <input
            type="number"
            value={count}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="counter-input"
            // Dynamic width ensures the number and text stay centered together
            style={{ width: `${String(count).length || 1}ch` }}
          />
          <span className="unit-label">{unitType}</span>
        </div>

        {/* Right Side: Plus Button */}
        <button 
            type="button" 
            onClick={handleIncrement} 
            className="counter-btn"
        >
          <FaPlus size={14} />
        </button>
      </div>
      <Toaster />
    </>
  );
};

export default Counter;