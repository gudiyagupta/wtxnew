'use client';

import React, { useMemo, useCallback } from 'react';
import { PendingActionListProps, AdditionalRequiredProduct } from '../types';
import materialStyles from '../../material-provisioning-card.module.css';

export const PendingActionList: React.FC<PendingActionListProps> = React.memo(
  ({ materials, onPendingAction, onChangeOrder }) => {
    const pendingItems = useMemo(() => {
      if (!materials || !Array.isArray(materials)) return [];
      return materials
        .map((item, index) => ({ item, originalIndex: index }))
        .filter(({ item }) => {
          return item.sellerPoId || item.rfqId;
        });
    }, [materials]);

    const handlePendingActionClick = useCallback(
      (e: React.MouseEvent, orderId: string) => {
        e.stopPropagation();
        onPendingAction(orderId);
      },
      [onPendingAction]
    );

    const handleChangeClick = useCallback(
      (e: React.MouseEvent, item: AdditionalRequiredProduct, productIndex: number) => {
        e.stopPropagation();
        onChangeOrder(item, productIndex);
      },
      [onChangeOrder]
    );

    if (pendingItems.length === 0) {
      return null;
    }

    return (
      <div className={materialStyles.pendingActionListContainer}>
        {pendingItems.map(({ item, originalIndex }, idx: number) => {
          const orderId = item.sellerPoId || item.rfqId || '';
          const productName = item.name || 'N/A';
          const displayId = item.sellerPoId || item.rfqId || '';

          return (
            <div key={`${orderId}-${idx}`} className={materialStyles.pendingActionListItem}>
              <div className={materialStyles.pendingActionListContent}>
                <span className={materialStyles.pendingActionListText}>
                  {displayId} {productName}
                </span>
              </div>
              <div className={materialStyles.pendingActionListActions}>
                <button
                  className={materialStyles.changeButton}
                  onClick={(e) => handleChangeClick(e, item, originalIndex)}
                  aria-label="Change order"
                >
                  Change
                </button>
                <button
                  className={materialStyles.pendingActionButton}
                  onClick={(e) => {
                    if(item.sellerPoId){  
                      window.location.href = `/app/active-order/${item.sellerPoId}?PoType=Seller`;
                    } else if(item.rfqId){
                      window.location.href = `/app/new-rfq`;
                    }
                  }}
                  aria-label="Pending action"
                >
                  Pending Action
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
PendingActionList.displayName = 'PendingActionList';

