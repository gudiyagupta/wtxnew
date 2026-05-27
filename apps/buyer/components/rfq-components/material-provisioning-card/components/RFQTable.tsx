'use client';

import React from 'react';
import { RFQTableProps } from '../types';
import { RFQTableRow } from './RFQTableRow';
import materialStyles from '../../material-provisioning-card.module.css';

export const RFQTable: React.FC<RFQTableProps> = React.memo(
  ({
    rfqs,
    loading,
    selectedOrders,
    onSelectRFQ,
    formatRFQ,
    showBoxCount = false,
    emptyMessage,
    loadingMessage,
  }) => {
    const headers = showBoxCount
      ? ['ID', 'Project Heading', 'Posted Date', 'Vendor', 'Status', 'No. of Box', 'Action']
      : ['ID', 'Project Heading', 'Posted Date', 'Vendor', 'Status', 'Action'];

    return (
      <div className={materialStyles.materialTableContainer}>
        <table className={materialStyles.materialTable}>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className={materialStyles.materialTableEmptyRow}>
                <td
                  colSpan={headers.length}
                  className={materialStyles.materialTableEmpty}
                >
                  {loadingMessage}
                </td>
              </tr>
            ) : rfqs.length === 0 ? (
              <tr className={materialStyles.materialTableEmptyRow}>
                <td
                  colSpan={headers.length}
                  className={materialStyles.materialTableEmpty}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rfqs.map((rfq) => {
                const formatted = formatRFQ(rfq);
                const isSelected = selectedOrders.some((o) => o.id === formatted.id);
                return (
                  <RFQTableRow
                    key={rfq.id}
                    rfq={rfq}
                    formatted={formatted}
                    isSelected={isSelected}
                    onSelect={() => onSelectRFQ(rfq)}
                    showBoxCount={showBoxCount}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
    );
  }
);
RFQTable.displayName = 'RFQTable';

