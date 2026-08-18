'use client';
import React, { useState } from 'react';
import { Globe, Info, Upload, FileText, Eye, Download, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './trade-documents-section.module.css';
import { UploadTradeDocumentModal, UploadTradeDocumentPayload } from './UploadTradeDocumentModal';
import { DOCUMENT_TYPES } from './UploadTradeDocumentModal';

/* ── Statuses before ON_HOLD — trade docs aren't relevant yet ─── */
export const TRADE_DOC_PRE_ON_HOLD_STATUSES = [
  'OPEN',
  'PAYMENT_INITIATED',
  'PAYMENT_INITIALED',
  'PAYMENT_VERIFIED',
];

/* ── Statuses where the section stays visible (docs list included) but uploading is locked ─── */
export const TRADE_DOC_UPLOAD_LOCKED_STATUSES = [
  'DELIVERED',
  'CANCELLED',
  'CANCEL',
  'DISPUTED',
];

export type TradeDocument = {
  id: string;
  name: string;
  documentType: string;
  uploadedBy: string;
  uploadedByRole: string;
  uploadedAt: string;
  url: string;
};

export type ViewerItem = {
  url: string;
  type: string;
  name?: string;
};

type Props = {
  orderStatus: string;
  documents?: TradeDocument[];
  canUpload?: boolean;
  onUpload?: (payload: UploadTradeDocumentPayload) => Promise<void> | void;
  /** Skip status-gate and always render (used on pre-shipment pages) */
  forceVisible?: boolean;
  /** Inject the app-specific AttachmentViewer so the shared lib stays decoupled */
  AttachmentViewer?: React.ComponentType<{
    isOpen: boolean;
    onClose: () => void;
    attachments: ViewerItem[];
    initialIndex?: number;
  }>;
  /** Order type — passed only from PPD (gox | thirdParty) */
  orderType?: string;
  /** Optional shipment route badge, e.g. "Domestic Shipment — Florida → Gujarat" */
  shipmentBadge?: string;
  /** When true, renders without the outer card wrapper (for embedding inside another card) */
  embedded?: boolean;
  /** Show the upload button in a disabled state (e.g. FedEx order without tracking number yet) */
  uploadDisabled?: boolean;
  /** Tooltip text when uploadDisabled is true */
  uploadDisabledTitle?: string;
  /** When false, heading reads "Trade Documents" instead of "International Trade Documents" */
  isInternational?: boolean;
};

const BADGE_MAP: Record<string, string> = {
  commercial_invoice:    styles.badgeBlue,
  certificate_of_origin: styles.badgeGreen,
  packing_list:          styles.badgePurple,
  pro_forma_invoice:     styles.badgeOrange,
  export_declaration:    styles.badgeOrange,
  other_customs:         styles.badgeGray,
};

function getDocLabel(value: string) {
  return DOCUMENT_TYPES.find((t) => t.value === value)?.label ?? value;
}

const PREVIEW_COUNT = 2;

export function TradeDocumentsSection({
  orderStatus,
  documents = [] as TradeDocument[],
  canUpload = true,
  onUpload,
  forceVisible = false,
  AttachmentViewer,
  orderType,
  shipmentBadge,
  embedded = false,
  uploadDisabled = false,
  uploadDisabledTitle,
  isInternational = true,
}: Props) {
  const [showModal, setShowModal] = useState(false);
  const [sectionOpen, setSectionOpen] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerItems, setViewerItems] = useState<ViewerItem[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);

  const openViewer = (doc: TradeDocument, index: number) => {
    const ext = doc.name.split('.').pop()?.toLowerCase() ?? '';
    setViewerItems([{ url: doc.url, type: ext, name: doc.name }]);
    setViewerIndex(0);
    setViewerOpen(true);
  };

  const downloadFile = async (doc: TradeDocument) => {
    try {
      const response = await fetch(doc.url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = doc.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // fallback: just open in new tab
    }
    window.open(doc.url, '_blank');
  };

  const visibleDocs = expanded ? documents : documents.slice(0, PREVIEW_COUNT);
  const hasMore = documents.length > PREVIEW_COUNT;
  const isUploadLockedStatus = TRADE_DOC_UPLOAD_LOCKED_STATUSES.includes(orderStatus);

  /* Only render when status qualifies (skip gate when forceVisible) */
  if (!forceVisible && TRADE_DOC_PRE_ON_HOLD_STATUSES.includes(orderStatus)) return null;

  /* Once no further uploads are possible (order delivered/cancelled/disputed),
     don't show an empty section with nothing but a disabled upload button. */
  if (documents.length === 0 && isUploadLockedStatus) return null;

  const handleUpload = async (payload: UploadTradeDocumentPayload) => {
    if (onUpload) await onUpload({ ...payload, orderType });
  };

  const inner = (
    <>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <button
            className={styles.collapseBtn}
            type="button"
            onClick={() => setSectionOpen((prev) => !prev)}
            aria-label={sectionOpen ? 'Collapse section' : 'Expand section'}
            aria-expanded={sectionOpen}
          >
            {sectionOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <Globe size={16} className={styles.globeIcon} />
          <h3 className={styles.title}>{isInternational ? 'International Trade Documents' : 'Trade Documents'}</h3>
          {shipmentBadge && (
            <span className={styles.shipmentBadge}>{shipmentBadge}</span>
          )}
          <button className={styles.infoBtn} type="button" aria-label="Document info">
            <Info size={14} />
            <div className={styles.tooltip}>
              <p className={styles.tooltipTitle}>
                Commonly uploaded international trade documents include:
              </p>
              <ul className={styles.tooltipList}>
                <li>Commercial Invoice</li>
                <li>Certificate of Origin</li>
                <li>Packing List</li>
                <li>Pro Forma Invoice</li>
                <li>Export/Import permits</li>
              </ul>
              <p className={styles.tooltipFooter}>
                Additional documents may be required depending on shipment destination, product category, and customs regulations.
              </p>
            </div>
          </button>
        </div>

        {(canUpload || uploadDisabled) && (
          <button
            className={styles.uploadBtn}
            type="button"
            onClick={uploadDisabled || isUploadLockedStatus ? undefined : () => setShowModal(true)}
            disabled={uploadDisabled || documents.length >= 5 || isUploadLockedStatus}
            title={
              uploadDisabled
                ? (uploadDisabledTitle ?? 'Upload is not available')
                : orderStatus === 'DELIVERED'
                ? 'Upload is not allowed after delivery'
                : isUploadLockedStatus
                ? 'Upload is not allowed for this order status'
                : documents.length >= 5
                ? 'Maximum 5 documents allowed'
                : undefined
            }
          >
            <Upload size={14} />
            Upload Document
          </button>
        )}
      </div>

      {sectionOpen && (
        <>
          {/* Table */}
          <div className={styles.tableWrap}>
            {documents.length === 0 ? (
              <p className={styles.empty}>No trade documents uploaded yet.</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Document Name</th>
                    <th>Type</th>
                    <th>Uploaded By</th>
                    <th>Upload Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDocs.map((doc, idx) => (
                    <tr key={doc.id}>
                      <td>
                        <div className={styles.docNameCell}>
                          <FileText size={15} className={styles.docIcon} />
                          <span className={styles.docName} title={doc.name}>{doc.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${BADGE_MAP[doc.documentType] ?? styles.badgeGray}`}>
                          {getDocLabel(doc.documentType)}
                        </span>
                      </td>
                      <td>{doc.uploadedByRole ? `${doc.uploadedBy} (${doc.uploadedByRole})` : doc.uploadedBy}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{doc.uploadedAt}</td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            className={styles.viewBtn}
                            type="button"
                            onClick={() => openViewer(doc, idx)}
                          >
                            <Eye size={13} /> View
                          </button>
                          <button
                            className={styles.downloadBtn}
                            type="button"
                            onClick={() => downloadFile(doc)}
                          >
                            <Download size={13} /> Download
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* View Items toggle */}
          {hasMore && (
            <div className={styles.viewItemsRow}>
              <button
                className={styles.viewItemsLink}
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
              >
                {expanded ? (
                  <><ChevronUp size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />Show Less</>
                ) : (
                  <><ChevronDown size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />View All Items ({documents.length})</>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );

  return (
    <>
      {embedded ? (
        <div className={styles.sectionEmbedded}>{inner}</div>
      ) : (
        <div className={styles.section}>{inner}</div>
      )}

      {showModal && (
        <UploadTradeDocumentModal
          onClose={() => setShowModal(false)}
          onUpload={handleUpload}
        />
      )}

      {AttachmentViewer && viewerOpen && (
        <AttachmentViewer
          isOpen={viewerOpen}
          onClose={() => setViewerOpen(false)}
          attachments={viewerItems}
          initialIndex={viewerIndex}
        />
      )}
    </>
  );
}
