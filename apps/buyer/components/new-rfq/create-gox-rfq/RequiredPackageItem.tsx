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
}

const RequiredPackageItem: React.FC<RequiredPackageItemProps> = ({
  package: pkg,
  onClick,
  isUsed = false,
  isAssigned = false,
}) => {
  const handleClick = () => {
    if (!isUsed && !isAssigned) {
      onClick(pkg);
    }
  };

  const isDisabled = isUsed || isAssigned;

  return (
    <div
      className={`${styles.packageItem} ${isDisabled ? styles.disabled : styles.available}`}
      onClick={handleClick}
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onKeyDown={(e) => {
        if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(pkg);
        }
      }}
      title={isUsed ? 'Already added to your package list' : isAssigned ? 'Already assigned to this order' : 'Click to add to your package list'}
    >
      <div className={styles.packageInfo}>
        <span className={styles.packageName}>{pkg.packageName}</span>
        <span className={styles.packageDimensions}>
          {pkg.length} x {pkg.width} x {pkg.height} {pkg.dimensionUnit}
        </span>
        <span className={styles.packageWeight}>
          {pkg.weight} {pkg.weightUnit}
        </span>
      </div>
      <div className={styles.packageCount}>
        <span className={styles.boxCount}>{pkg.boxCount}</span>
        <span className={styles.boxLabel}>Boxes</span>
      </div>
      {!isDisabled && (
        <div className={styles.packageAction}>
          <i className="bi bi-arrow-right-circle"></i>
        </div>
      )}
      {isUsed && (
        <div className={styles.usedBadge}>
          <i className="bi bi-check-circle"></i>
        </div>
      )}
    </div>
  );
};

export default RequiredPackageItem;