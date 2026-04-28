'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useApolloClient, useMutation } from '@apollo/client';
import { useSearchParams } from 'next/navigation';
import {
  DISCONNECTED_PPD_ORDERS,
  DISCONNECT_ORDER_FROM_RFQ,
  GET_ALL_RFQS_LIST,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import toast from 'react-hot-toast';
import {
  MaterialProvisioningCardProps,
  AdditionalRequiredProduct,
} from './types';
import { PendingActionList } from './components/PendingActionList';
import { MaterialProvisioningCardContent } from './MaterialProvisioningCardContent';

const normalizePoType = (value?: string | null) => {
  const normalizedValue = String(value || '')
    .trim()
    .toLowerCase();

  if (normalizedValue === 'seller') return 'Seller';
  if (normalizedValue === 'ppd') return 'Ppd';
  if (normalizedValue === 'transx') return 'Transx';
  if (normalizedValue === 'gox') return 'GOX';
  return String(value || '').trim();
};

export default function MaterialProvisioningCard({
  orderData,
  refetchOrderDetails,
}: MaterialProvisioningCardProps) {
  const apolloClient = useApolloClient();
  const searchParams = useSearchParams();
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
  const pendingTransportMaterials = useMemo(() => {
    const convertedTransxRfqIds = new Set(
      (orderData?.transxOrderDetails || [])
        .map((transxOrder) => transxOrder?.transxPo?.rfqId || transxOrder?.rfqId)
        .filter((id): id is string => Boolean(id))
    );
    const rfqTypeParam =
      String(orderData?.rfqType || '')
        .trim()
        .toLowerCase() === 'invited'
        ? 'Invited'
        : 'open';

    return (orderData?.transxRfqDetails || [])
      .filter((rfq) => {
        const rfqId = rfq?.id || rfq?.rfqId;
        return Boolean(rfqId) && !convertedTransxRfqIds.has(rfqId as string);
      })
      .map((rfq) => {
        const rfqId = rfq?.id || rfq?.rfqId || '';

        return {
          productId: `pending-transx-rfq-${rfqId}`,
          name: rfq?.title || rfq?.name || 'Transport RFQ',
          rfqId,
          provider: 'Buyer',
          createdAt: rfq?.createdAt || null,
          connectedAt: rfq?.connectedAt || rfq?.updatedAt || null,
          disconnectUsingRfqMutation: true,
          pendingActionHref: `/app/new-rfq/ongoing-rfq/open?id=${rfqId}&sourcing=TransxRFQ&type=${rfqTypeParam}`,
        };
      });
  }, [orderData]);
  const pendingActionMaterials = useMemo(
    () => [...pendingTransportMaterials, ...additionalRequiredProducts],
    [additionalRequiredProducts, pendingTransportMaterials]
  );

  const ppdPoId = useMemo(() => {
    return orderData?.ppdPo?.poId || orderData?.id || '';
  }, [orderData]);
  const resolvedPoType = useMemo(
    () =>
      normalizePoType(
        searchParams?.get('PoType') || orderData?.poType || orderData?.PoType
      ),
    [searchParams, orderData?.poType, orderData?.PoType]
  );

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
    DISCONNECT_ORDER_FROM_RFQ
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
        const shouldUseDisconnectRFQMutation =
          item.disconnectUsingRfqMutation === true || resolvedPoType !== 'Ppd';

        if (shouldUseDisconnectRFQMutation) {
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

          if (data?.disconnectOrderFromRFQ?.success) {
            toast.success(
              data.disconnectOrderFromRFQ.message ||
                'Order disconnected successfully'
            );
            await apolloClient.refetchQueries({
              include: [GET_ALL_RFQS_LIST],
            });
          } else {
            toast.error(
              data?.disconnectOrderFromRFQ?.message ||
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
      apolloClient,
      ppdPoId,
      resolvedPoType,
      orderData,
      refetchOrderDetails,
    ]
  );

  return (
    <>
      {/* Pending Action List - Above All Product Sections */}
      <PendingActionList
        materials={pendingActionMaterials}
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

