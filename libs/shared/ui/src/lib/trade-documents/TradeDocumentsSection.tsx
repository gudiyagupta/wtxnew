'use client';
import React, { useState } from 'react';
import { Globe, Info, Upload, FileText, Eye, Download, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './trade-documents-section.module.css';
import { UploadTradeDocumentModal, UploadTradeDocumentPayload } from './UploadTradeDocumentModal';
import { DOCUMENT_TYPES } from './UploadTradeDocumentModal';

/* ── Statuses that allow the section to appear ─────────── */
export const TRADE_DOC_VISIBLE_STATUSES = [
  'READY_FOR_PICKUP',
  'READY_FOR_PICKUP_BUYER',
  'READY_FOR_PICKUP_SELLER',
  'READY_FOR_PICKUP_PPD',
  'IN_TRANSIT',
  'IN_TRANSIT_PPD',
  'DELIVERED',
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

/* ── Dummy static data (replace with real API data later) ─ */
const DUMMY_DOCUMENTS: TradeDocument[] = [
  {
    id: '1',
    name: 'Commercial_Invoice_PO533R.pdf',
    documentType: 'commercial_invoice',
    uploadedBy: 'Mical Jordan',
    uploadedByRole: 'Buyer',
    uploadedAt: '25 Jan 2025 8:00 PM',
    url: '#',
  },
  {
    id: '2',
    name: 'Packing_List_Jan2025.pdf',
    documentType: 'packing_list',
    uploadedBy: 'Mical Jordan',
    uploadedByRole: 'Buyer',
    uploadedAt: '25 Jan 2025 9:30 PM',
    url: '#',
  },
  {
    id: '3',
    name: 'Certificate_of_Origin_WTX.pdf',
    documentType: 'certificate_of_origin',
    uploadedBy: 'Raj Sharma',
    uploadedByRole: 'Seller',
    uploadedAt: '26 Jan 2025 10:15 AM',
    url: '#',
  },
  {
    id: '4',
    name: 'Export_Declaration_Jan2025.docx',
    documentType: 'export_declaration',
    uploadedBy: 'Raj Sharma',
    uploadedByRole: 'Seller',
    uploadedAt: '26 Jan 2025 11:45 AM',
    url: '#',
  },
  {
    id: '5',
    name: 'Pro_Forma_Invoice_PO533.pdf',
    documentType: 'pro_forma_invoice',
    uploadedBy: 'GoX Logistics',
    uploadedByRole: 'GoX',
    uploadedAt: '27 Jan 2025 2:00 PM',
    url: '#',
  },
];

const PREVIEW_COUNT = 2;

export function TradeDocumentsSection({
  orderStatus,
  documents = DUMMY_DOCUMENTS,
  canUpload = true,
  onUpload,
  forceVisible = false,
  AttachmentViewer,
  orderType,
}: Props) {
  const [showModal, setShowModal] = useState(false);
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

  /* Only render when status qualifies (skip gate when forceVisible) */
  if (!forceVisible && !TRADE_DOC_VISIBLE_STATUSES.includes(orderStatus)) return null;

  const handleUpload = async (payload: UploadTradeDocumentPayload) => {
    if (onUpload) await onUpload({ ...payload, orderType });
  };

  return (
    <>
      <div className={styles.section}>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <Globe size={16} className={styles.globeIcon} />
            <h3 className={styles.title}>International Trade Documents</h3>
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

          {canUpload && (
            <button
              className={styles.uploadBtn}
              type="button"
              onClick={() => setShowModal(true)}
              disabled={documents.length >= 5}
              title={documents.length >= 5 ? 'Maximum 5 documents allowed' : undefined}
            >
              <Upload size={14} />
              Upload Document
            </button>
          )}
        </div>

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
      </div>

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
