'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMutation } from '@apollo/client';
import {
  DISCONNECTED_PPD_ORDERS,
  DISCONNECT_RFQ_FROM_PPD_ORDER,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import toast from 'react-hot-toast';
import {
  MaterialProvisioningCardProps,
  AdditionalRequiredProduct,
  OrderData,
} from './types';
import { PendingActionList } from './components/PendingActionList';
import { MaterialProvisioningCardContent } from './MaterialProvisioningCardContent';

export default function MaterialProvisioningCard({
  orderData,
  refetchOrderDetails,
}: MaterialProvisioningCardProps) {
  const additionalRequiredProducts = useMemo(() => {
    const products = orderData?.additionalRequiredProduct || [];
    // Keep original array index so connect/disconnect always target correct backend slot.
    return products
      .map((product: AdditionalRequiredProduct, index: number) => ({
        ...product,
        sourceIndex: index,
      }))
      .filter(
        (product: AdditionalRequiredProduct) =>
          product?.provider === 'Buyer' || product?.provider === 'buyer'
      );
  }, [orderData]);

  const ppdPoId = useMemo(() => {
    return orderData?.ppdPo?.poId || orderData?.id || '';
  }, [orderData]);

  // Shared state for accordion expansion across all products
  const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({});

  // By default open the first accordion
  useEffect(() => {
    if (
      additionalRequiredProducts.length > 0 &&
      Object.keys(expandedAccordions).length === 0
    ) {
      setExpandedAccordions({ '0': true });
    }
  }, [additionalRequiredProducts, expandedAccordions]);

  // Handle pending action - navigate to order details using seller PO id
  const handlePendingAction = useCallback((poId: string) => {
    window.location.href = `/app/active-order/${poId}?PoType=Seller`;
  }, []);

  // Handle change order from pending action table - disconnect order
  const [disconnectFromPPDOrder] = useMutation(DISCONNECTED_PPD_ORDERS);
  const [disconnectRFQFromPPDOrder] = useMutation(
    DISCONNECT_RFQ_FROM_PPD_ORDER
  );

  const handleChangeOrderFromTable = useCallback(
    async (item: AdditionalRequiredProduct, productIndex: number) => {
      // First check if rfqId exists in additionalRequiredProduct
      let rfqId = item.rfqId;

      // If rfqId is not present, check in sellerOrderDetails
      if (!rfqId && item.sellerPoId && orderData?.sellerOrderDetails) {
        const matchingSellerOrder = orderData.sellerOrderDetails.find(
          (sellerOrder) => sellerOrder.sellerPo?.poId === item.sellerPoId
        );
        if (matchingSellerOrder?.sellerPo?.rfqId) {
          rfqId = matchingSellerOrder.sellerPo.rfqId;
        }
      }

      try {
        // Use strict null/undefined check for connectedOrder.
        if (item.connectedOrder == null) {
          if (!rfqId) {
            toast.error('RFQ ID is missing');
            return;
          }
          const { data } = await disconnectRFQFromPPDOrder({
            variables: {
              input: {
                rfqId,
              },
            },
          });

          if (data?.disconnectRFQFromPPDOrder?.success) {
            toast.success(
              data.disconnectRFQFromPPDOrder.message ||
                'Order disconnected successfully'
            );
          } else {
            toast.error(
              data?.disconnectRFQFromPPDOrder?.message ||
                'Failed to disconnect order'
            );
          }
        } else {
          if (!ppdPoId) {
            toast.error('PPD PO ID is missing');
            return;
          }
          if (!rfqId) {
            toast.error('RFQ ID is missing');
            return;
          }
          const { data } = await disconnectFromPPDOrder({
            variables: {
              input: {
                ppdPoId: ppdPoId,
                productIdIndex: productIndex.toString(),
                rfqId,
              },
            },
          });

          if (data?.disconnectFromPPDOrder?.success) {
            toast.success(
              data.disconnectFromPPDOrder.message ||
                'Order disconnected successfully'
            );
          } else {
            toast.error(
              data?.disconnectFromPPDOrder?.message ||
                'Failed to disconnect order'
            );
          }
        }

        // Refetch order details instead of reloading
        if (refetchOrderDetails) {
          await refetchOrderDetails();
        } else {
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to disconnect order';
        console.error('Error disconnecting order:', error);
        toast.error(errorMessage);
      }
    },
    [
      disconnectFromPPDOrder,
      disconnectRFQFromPPDOrder,
      ppdPoId,
      orderData,
      refetchOrderDetails,
    ]
  );

  return (
    <>
      {/* Pending Action List - Above All Product Sections */}
      <PendingActionList
        materials={additionalRequiredProducts}
        orderData={orderData}
        onPendingAction={handlePendingAction}
        onChangeOrder={handleChangeOrderFromTable}
      />
     

      {/* Product Accordions */}
      {additionalRequiredProducts.map(
        (material: AdditionalRequiredProduct, materialIndex: number) => {
          // Skip rendering accordion and tables if sellerPoId or rfqId is present
          if (material?.sellerPoId || material?.rfqId) {
            return null;
          }

          const materialName = material?.name || 'Material';
          const productIdIndex = material?.sourceIndex ?? materialIndex;

          return (
            <MaterialProvisioningCardContent
              key={material?.productId || productIdIndex}
              materialName={materialName}
              productIdIndex={productIdIndex}
              ppdPoId={ppdPoId}
              orderData={orderData}
              expandedAccordions={expandedAccordions}
              setExpandedAccordions={setExpandedAccordions}
              onPendingAction={handlePendingAction}
              onChangeAction={handleChangeOrderFromTable}
              refetchOrderDetails={refetchOrderDetails}
            />
          );
        }
      )}
    </>
  );
}

