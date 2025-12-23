'use client';

import React from 'react';
import { TabButtonProps } from '../types';
import materialStyles from '../../material-provisioning-card.module.css';

export const TabButton: React.FC<TabButtonProps> = React.memo(
  ({ label, isActive, onClick }) => (
    <button
      className={`${materialStyles.materialTab} ${
        isActive ? materialStyles.materialTabActive : ''
      }`}
      onClick={onClick}
      aria-selected={isActive}
      role="tab"
    >
      {label}
    </button>
  )
);
TabButton.displayName = 'TabButton';

