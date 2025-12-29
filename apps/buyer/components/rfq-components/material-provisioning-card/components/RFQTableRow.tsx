'use client';

import React, { useCallback } from 'react';
import { RFQTableRowProps } from '../types';
import { getStatusDisplay } from '../utils';
import materialStyles from '../../material-provisioning-card.module.css';

export const RFQTableRow: React.FC<RFQTableRowProps> = React.memo(
  ({ rfq, formatted, isSelected, onSelect, showBoxCount = false }) => {
    const handleVendorClick = useCallback((e: React.MouseEvent) => {
      e.preventDefault();
    }, []);

    return (
      <tr>
        <td className={materialStyles.idColumn}>{formatted.id}</td>
        <td className={materialStyles.headingColumn}>
          {formatted.projectHeading}
        </td>
        <td className={materialStyles.dateColumn}>{formatted.postedDate}</td>
        <td className={materialStyles.vendorColumn}>
          {formatted.vendor !== '—' ? (
            <a
              href="#"
              onClick={handleVendorClick}
              className={materialStyles.vendorLink}
              aria-label={`View vendor ${formatted.vendor}`}
            >
              {formatted.vendor}
            </a>
          ) : (
            <span>—</span>
          )}
        </td>
        {showBoxCount ? (
          <td className={materialStyles.boxColumn}>
            <span>{rfq.packageCount || '—'}</span>
          </td>
        ) : (
          <td className={materialStyles.statusColumn}>
            <span>{getStatusDisplay(formatted.status)}</span>
          </td>
        )}
        <td className={materialStyles.actionColumn}>
          <div className={materialStyles.checkboxWrapper}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onSelect}
              className={materialStyles.checkbox}
              aria-label={`Select RFQ ${formatted.id}`}
            />
          </div>
        </td>
      </tr>
    );
  }
);
RFQTableRow.displayName = 'RFQTableRow';

