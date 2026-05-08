'use client';

import React from 'react';
import styles from './RequiredPackageItem.module.css';

export interface RequiredPackageData {
  id: string;
  packageName: string;
  dimensionUnit: string;
  length: string;
  width: string;
  height: string;
  weightUnit: string;
  weight: string;
  boxCount: number;
}

interface RequiredPackageItemProps {
  package: RequiredPackageData;
  onClick: (pkg: RequiredPackageData) => void;
  isUsed?: boolean;
  isAssigned?: boolean;
  isChecked?: boolean;
}

const RequiredPackageItem: React.FC<RequiredPackageItemProps> = ({
  package: pkg,
  onClick,
  isUsed = false,
  isAssigned = false,
  isChecked = false,
}) => {
  const handleClick = () => {
    if (!isUsed && !isAssigned) {
      onClick(pkg);
    }
  };

  const isDisabled = isUsed || isAssigned;
  const boxLabel = pkg.boxCount === 1 ? 'Box' : 'Boxes';

  return (
    <div
      className={`${styles.packageItem} ${isDisabled ? styles.disabled : styles.available} ${isChecked ? styles.checked : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onKeyDown={(e) => {
        if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(pkg);
        }
      }}
      title={isUsed ? 'Already added to your package list' : isAssigned ? 'Already assigned to this order' : 'Click to select'}
    >
      <div className={styles.packageHeader}>
        <span className={styles.packageName}>{pkg.packageName}</span>
        <span className={styles.boxCountLabel}>{pkg.boxCount} {boxLabel}</span>
      </div>
      <div className={styles.packageDetails}>
        <div className={styles.checkboxCol}>
          <div className={`${styles.checkbox} ${(isChecked || isDisabled) ? styles.checkboxChecked : ''}`}>
            {(isChecked || isDisabled) && <i className="bi bi-check"></i>}
          </div>
        </div>
        <div className={styles.packageInfo}>
          <span className={styles.packageDimensions}>
            <i className="bi bi-box"></i>
            {pkg.length} x {pkg.width} x {pkg.height} {pkg.dimensionUnit}
          </span>
          <span className={styles.packageWeight}>
            <i className="bi bi-clipboard"></i>
            {pkg.weight} {pkg.weightUnit}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RequiredPackageItem;
