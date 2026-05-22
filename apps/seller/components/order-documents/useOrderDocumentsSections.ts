'use client';

import { useMemo } from 'react';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import {
  DOWNLOAD_PO,
  GENERATE_INVOICE_PDF,
  GET_ORDER_DOCUMENTS_LIST,
} from 'apps/seller/graphql/queries/order-documents';
import type { DownloadDocumentSection } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

export const useOrderDocumentsSections = (mainOrderId?: string | null) => {
  const [generateInvoicePdf] = useMutation(GENERATE_INVOICE_PDF);
  const [downloadPo] = useLazyQuery(DOWNLOAD_PO);
  const { data } = useQuery(GET_ORDER_DOCUMENTS_LIST, {
    variables: { mainOrderId: mainOrderId ?? '' },
    skip: !mainOrderId,
  });

  const normalizeTypeLabel = (poType?: string | null, label?: string | null) => {
    const normalizedType = poType === 'Transx' ? 'GOX' : poType || '';
    if (!label) return normalizedType || '';
    if (poType === 'Transx') {
      return label.replace(/^Transx\b/, 'GOX');
    }
    return label;
  };

  const handleDownloadPo = async (poId?: string) => {
    if (!poId) return;
    const toastId = toast.loading('Preparing purchase order...');
    try {
      const response = await downloadPo({ variables: { poId } });
      const result = response?.data?.downloadPo;
      if (result?.success && result?.pdfUrl) {
        const link = document.createElement('a');
        link.href = result.pdfUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.click();
        toast.success(result.message || 'Purchase order downloaded');
      } else {
        toast.error(result?.message || 'Failed to download purchase order');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to download purchase order');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleInvoiceDownload = async (orderId?: string) => {
    if (!orderId) return;
    const toastId = toast.loading('Preparing invoice...');
    try {
      const response = await generateInvoicePdf({
        variables: { orderId },
      });
      const result = response?.data?.generateInvoicePDF;
      if (result?.success && result?.invoiceUrl) {
        const link = document.createElement('a');
        link.href = result.invoiceUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.click();
        toast.success(result.message || 'Invoice generated');
      } else {
        toast.error(result?.message || 'Failed to generate invoice');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate invoice');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const sections: DownloadDocumentSection[] = useMemo(() => {
    const docs = data?.getOrderDocumentsList;
    const purchaseOrders = docs?.purchaseOrders ?? [];
    const paymentReceipts = docs?.paymentReceipts ?? [];

    const mappedSections: DownloadDocumentSection[] = [
      {
        title: 'Purchase order',
        items: purchaseOrders.map((item: any) => ({
          id: item.poId || item.displayId,
          title: item.displayId || `PO ${item.poId}`,
          subtitle: normalizeTypeLabel(item.poType, item.label),
          onClick: () => handleDownloadPo(item.poId),
        })),
      },
      {
        title: 'Payment Receipt',
        items: paymentReceipts.map((item: any) => ({
          id: item.paymentId || item.displayId,
          title: item.displayId || `PR ${item.paymentId}`,
          subtitle: normalizeTypeLabel(item.poType, item.label),
          onClick: () => handleInvoiceDownload(item.orderId),
        })),
      },
    ];

    return mappedSections.filter((section) => section.items.length > 0);
  }, [data]);

  return sections;
};

