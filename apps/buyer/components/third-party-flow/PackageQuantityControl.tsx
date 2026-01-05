'use client';

import React from 'react';
import { Minus, Plus } from 'lucide-react';
import styles from './ArrangeTransport.module.css';

interface PackageQuantityControlProps {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

const PackageQuantityControl: React.FC<PackageQuantityControlProps> = ({
  quantity,
  onDecrease,
  onIncrease,
  min = 0,
  max,
  disabled = false,
}) => {
  const canDecrease = !disabled && quantity > min;
  const canIncrease = !disabled && (max === undefined || quantity < max);

  return (
    <div className={styles.quantityControl}>
      <button
        type="button"
        onClick={onDecrease}
        disabled={!canDecrease}
        className={`${styles.quantityButton} ${!canDecrease ? styles.quantityButtonDisabled : ''}`}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <span className={styles.quantityValue}>{quantity}</span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={!canIncrease}
        className={`${styles.quantityButton} ${!canIncrease ? styles.quantityButtonDisabled : ''}`}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
};

export default PackageQuantityControl;

