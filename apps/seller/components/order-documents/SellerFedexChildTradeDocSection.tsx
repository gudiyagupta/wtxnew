'use client';
import { useQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import { TradeDocumentsSection, ShipmentBadge } from '@wtx/shared/ui';
import type { TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import { GET_TRADE_DOCUMENTS_LIST, ATTACH_FEDEX_POST_DOCUMENT } from 'apps/seller/graphql/queries/new-rfq';
import AttachmentViewer from 'apps/seller/components/message/attachment-viewer';

function normalizeDocType(apiType: string): string {
  const lower = (apiType ?? '').toLowerCase();
  if (lower === 'other') return 'other_customs';
  return lower;
}

function formatTradeDocDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  } catch { return iso; }
}

function formatUploadedByRole(role: string): string {
  const map: Record<string, string> = { buyer: 'Buyer', seller: 'Seller', ppd: 'PPD', transx: 'GoX' };
  return map[(role ?? '').toLowerCase()] ?? role ?? '';
}

function formatUploadedByName(doc: any): string {
  return (doc?.uploadedByName ?? '').trim();
}

interface Props {
  childOrderId: string;
  orderStatus: string;
  trackingNumber: string | null;
  pickupAddress?: any;
  deliveryAddress?: any;
}

export function SellerFedexChildTradeDocSection({ childOrderId, orderStatus, trackingNumber, pickupAddress, deliveryAddress }: Props) {
  const [attachFedexPostDocMutation] = useMutation(ATTACH_FEDEX_POST_DOCUMENT);

  const { data: tradeDocsData, refetch: refetchTradeDocs } = useQuery(GET_TRADE_DOCUMENTS_LIST, {
    variables: { input: { orderId: childOrderId } },
    skip: !childOrderId,
    fetchPolicy: 'cache-and-network',
  });

  const documents: TradeDocument[] = (tradeDocsData?.getTradeDocumentsList?.data ?? []).map(
    (doc: any): TradeDocument => ({
      id: doc.id,
      name: doc.document?.name ?? 'Unknown',
      documentType: normalizeDocType(doc.documentType ?? ''),
      uploadedBy: formatUploadedByName(doc) || formatUploadedByRole(doc.uploadedBy ?? ''),
      uploadedByRole: formatUploadedByName(doc) ? formatUploadedByRole(doc.uploadedBy ?? '') : '',
      uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
      url: doc.document?.url ?? '',
    })
  );

  const handleUpload = async (payload: UploadTradeDocumentPayload) => {
    const toastId = toast.loading('Uploading document...');
    try {
      const ext = payload.file.name.split('.').pop() ?? 'bin';
      const s3Key = `trade-docs/WTX-${Date.now()}.${ext}`;
      const stored = await Storage.put(s3Key, payload.file, { contentType: payload.file.type });
      const signedUrl = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (signedUrl as string).split('?')[0];

      const { data: uploadData } = await attachFedexPostDocMutation({
        variables: {
          input: {
            orderId: childOrderId,
            trackingNumber,
            documentType: payload.documentType.toUpperCase(),
            document: { id: stored.key, url: cleanUrl, name: payload.file.name, type: payload.file.type },
            notes: payload.notes || null,
          },
        },
      });

      const success = uploadData?.attachFedexPostDocument?.success;
      const errorMsg = uploadData?.attachFedexPostDocument?.message || 'Upload failed';
      if (success) {
        toast.success('Document uploaded successfully');
        refetchTradeDocs?.();
      } else {
        throw new Error(errorMsg);
      }
    } catch (err: any) {
      console.error('[SellerFedexChildTradeDocSection] upload failed:', err);
      toast.error(err?.message || 'Upload failed');
      throw err;
    } finally {
      toast.dismiss(toastId);
    }
  };

  const PRE_ON_HOLD_STATUSES = ['OPEN', 'PAYMENT_INITIATED', 'PAYMENT_INITIALED', 'PAYMENT_VERIFIED'];
  const canUpload = !PRE_ON_HOLD_STATUSES.includes(orderStatus);

  if (PRE_ON_HOLD_STATUSES.includes(orderStatus)) return null;

  return (
    <>
      <ShipmentBadge pickupAddress={pickupAddress} deliveryAddress={deliveryAddress} />
      <TradeDocumentsSection
        orderStatus={orderStatus}
        documents={documents}
        canUpload={canUpload}
        onUpload={canUpload ? handleUpload : undefined}
        AttachmentViewer={AttachmentViewer}
        orderType="thirdParty"
      />
    </>
  );
}
