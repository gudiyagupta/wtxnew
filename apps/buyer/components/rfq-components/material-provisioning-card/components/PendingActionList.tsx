'use client';

import React, { useMemo, useCallback } from 'react';
import { PendingActionListProps, AdditionalRequiredProduct } from '../types';
import { formatDate, getStatusDisplay } from '../utils';
import materialStyles from '../../material-provisioning-card.module.css';

export const PendingActionList: React.FC<PendingActionListProps> = React.memo(
  ({ materials, orderData, onPendingAction, onChangeOrder }) => {
    // Helper function to get seller order details for an item
    const getSellerOrderDetails = useCallback((item: any) => {
      if (!orderData?.sellerOrderDetails || !item.sellerPoId) return null;
      return orderData.sellerOrderDetails.find(
        (sellerOrder) =>
          sellerOrder.sellerPo?.poId === item.sellerPoId ||
          sellerOrder.id === item.sellerPoId
      );
    }, [orderData]);

    // Split items into list items and table items based on orderStatus
    // Group table items by product name
    const { listItems, tableItemsByProduct } = useMemo(() => {
      if (!materials || !Array.isArray(materials)) return { listItems: [], tableItemsByProduct: {} };

      const allItems = materials
        .map((item, index) => ({ item, originalIndex: index }))
        .filter(({ item }) => {
          return item.sellerPoId || item.rfqId;
        });

      const list: typeof allItems = [];
      const tableByProduct: Record<string, typeof allItems> = {};

      allItems.forEach(({ item, originalIndex }) => {
        const status = item.orderStatus;
        // Show as list if status is null, "Accepted", "payment_initiated", "open", or "on_hold" (case-insensitive)
        const normalizedStatus = status?.toLowerCase();
        if (
          status === null ||
          status === undefined ||
          status === 'Accepted' ||
          status === 'ACCEPTED' ||
          normalizedStatus === 'payment_initiated' ||
          normalizedStatus === 'open' ||
          normalizedStatus === 'on_hold'
        ) {
          list.push({ item, originalIndex });
        } else {
          // Group by product name
          const productName = item.name || 'Other Products';
          if (!tableByProduct[productName]) {
            tableByProduct[productName] = [];
          }
          tableByProduct[productName].push({ item, originalIndex });
        }
      });

      return { listItems: list, tableItemsByProduct: tableByProduct };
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

    const handleTrackOrder = useCallback(
      (e: React.MouseEvent, sellerPoId: string) => {
        e.stopPropagation();
        window.location.href = `/app/active-order/${sellerPoId}?PoType=Seller`;
      },
      []
    );

    // Check if we should show Track Order column (only for IN_TRANSIT or DELIVERED)
    const shouldShowTrackOrder = useCallback((status: string) => {
      const normalizedStatus = status?.toUpperCase();
      return normalizedStatus === 'IN_TRANSIT' || normalizedStatus === 'DELIVERED';
    }, []);

    if (listItems.length === 0 && Object.keys(tableItemsByProduct).length === 0) {
      return null;
    }

    return (
      <div className={materialStyles.pendingActionListContainer}>
        {/* List View - for null, Accepted, payment_initiated */}
        {listItems.length > 0 && (
          <div>
            {listItems.map(({ item, originalIndex }, idx: number) => {
              const orderId = item.sellerPoId || item.rfqId || '';
              const productName = item.name || 'N/A';
              const displayId = item.sellerPoId || item.rfqId || '';
              const targetProductIndex = item.sourceIndex ?? originalIndex;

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
                      onClick={(e) => handleChangeClick(e, item, targetProductIndex)}
                      aria-label="Change order"
                    >
                      Change
                    </button>
                    <button
                      className={materialStyles.pendingActionButton}
                      onClick={(e) => {
                        if (item.disconnectUsingRfqMutation && item.rfqId) {
                          window.location.href = `/app/new-rfq/ongoing-rfq/open?id=${item.rfqId}&sourcing=TransxRFQ&type=open`;
                        } else if (item.pendingActionHref) {
                          window.location.href = item.pendingActionHref;
                        } else if (item.sellerPoId) {
                          window.location.href = `/app/active-order/${item.sellerPoId}?PoType=Seller`;
                        } else if (item.rfqId) {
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
        )}

        {/* Table View - grouped by product name */}
        {Object.entries(tableItemsByProduct).map(([productName, tableItems]) => {
          return (
            <div key={productName} className={materialStyles.pendingActionTableWrapper}>
              {/* Product Name Heading */}
              <div className={materialStyles.pendingActionTableHeader}>
                <h3 className={materialStyles.pendingActionTableTitle}>{productName}</h3>
              </div>
              
              {/* Table */}
              <div className={materialStyles.materialTableContainer}>
                <table className={materialStyles.materialTable}>
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>ID</th>
                      <th>Project Heading</th>
                      <th>Posted Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableItems.map(({ item, originalIndex }, idx: number) => {
                      const orderId = item.sellerPoId || item.rfqId || '';
                      const sellerOrderDetails = getSellerOrderDetails(item);
                      const connectedOrder = (item as any).connectedOrder;
                      const sellerOrderDetailsAny = sellerOrderDetails as any;
                      const effectiveOrder = sellerOrderDetailsAny || connectedOrder;
                      const orderKind = String(effectiveOrder?.poType || '').toLowerCase();
                      const isGoXOrder =
                        orderKind === 'transx' ||
                        orderKind === 'gox' ||
                        orderKind.includes('transx');
                      const projectHeading =
                        sellerOrderDetails?.productName ||
                        sellerOrderDetails?.item?.name ||
                        connectedOrder?.item?.name ||
                        connectedOrder?.title ||
                        item.name ||
                        'N/A';
                      const postedDate = isGoXOrder
                        ? formatDate(
                            connectedOrder?.createdAt ||
                              sellerOrderDetailsAny?.createdAt ||
                              item.connectedAt ||
                              item.createdAt
                          )
                        : formatDate(
                            sellerOrderDetails?.createdAt ||
                              sellerOrderDetails?.sellerPo?.date ||
                              connectedOrder?.createdAt ||
                              item.connectedAt ||
                              item.createdAt
                          );
                      const vendor = isGoXOrder
                        ? (
                            connectedOrder?.transx?.businessName ||
                            sellerOrderDetailsAny?.transx?.businessName ||
                            connectedOrder?.seller?.businessName ||
                            item.seller ||
                            '—'
                          )
                        : (
                            sellerOrderDetails?.seller?.businessName ||
                            connectedOrder?.seller?.businessName ||
                            connectedOrder?.ppd?.businessName ||
                            item.seller ||
                            '—'
                          );
                      const status =
                        item.orderStatus ||
                        effectiveOrder?.orderStatus ||
                        '—';
                      const displayStatus = getStatusDisplay(status);
                      const showTrackOrder = shouldShowTrackOrder(status);
                      
                      // Get connectedOrder data for pending action button
                      const PoId = connectedOrder?.id || '';
                      const poType = connectedOrder?.poType || effectiveOrder?.poType || 'Ppd';

                      return (
                        <tr key={`${orderId}-${idx}`}>
                          <td className={materialStyles.vendorColumn}>
                            {vendor !== '—' ? (
                              <span className={materialStyles.vendorLink}>{vendor}</span>
                            ) : (
                              <span>—</span>
                            )}
                          </td>
                          <td className={materialStyles.idColumn}>{orderId}</td>
                          <td className={materialStyles.headingColumn}>{projectHeading}</td>
                          <td className={materialStyles.dateColumn}>{postedDate}</td>
                          <td className={materialStyles.statusColumn}>
                            <span style={{ color: (status?.toUpperCase() === 'IN_TRANSIT' || status?.toUpperCase() === 'DELIVERED' || displayStatus === 'In Transit' || displayStatus === 'Delivered') ? '#0fac6a' : '#404040' }}>
                              {displayStatus}
                            </span>
                          </td>
                          <td>
                            {showTrackOrder && item.sellerPoId ? (
                              <a
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleTrackOrder(e, item.sellerPoId!);
                                }}
                                style={{ 
                                  color: '#007bff', 
                                  textDecoration: 'underline',
                                  cursor: 'pointer',
                                  fontFamily: 'DM Sans, sans-serif',
                                  fontSize: '14px'
                                }}
                                aria-label="Track order"
                              >
                                Track Order
                              </a>
                            ) : PoId ? (
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  window.location.href = `/app/active-order/${PoId}?PoType=${poType}`;
                                }}
                                className={materialStyles.pendingActionButton}
                                style={{
                                  fontFamily: 'DM Sans, sans-serif',
                                  fontSize: '14px',
                                  padding: '6px 12px',
                                  cursor: 'pointer'
                                }}
                                aria-label="Pending action"
                              >
                                Pending Action
                              </button>
                            ) : (
                              <span>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
PendingActionList.displayName = 'PendingActionList';


