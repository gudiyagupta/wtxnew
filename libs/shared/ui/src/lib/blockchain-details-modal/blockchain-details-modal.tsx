'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const EXPLORER_BASE_URL = String(
  process.env.NEXT_PUBLIC_BASE_URL_TXN_EXPLORER || ''
).trim();

const STATUS_DOT_COLOR: Record<string, string> = {
  DELIVERED: '#22C55E',
  PAYMENT_VERIFIED: '#3B82F6',
  DSR_MINTED: '#8B5CF6',
};

const getStatusDotColor = (status: string) =>
  STATUS_DOT_COLOR[status?.toUpperCase().replace(/\s+/g, '_')] || '#F59E0B';

const STATUS_LABEL: Record<string, string> = {
  OPEN: 'Open',
  ON_HOLD: 'On Hold',
  ACCEPTED: 'Accepted',
  AWAITING_PAYMENT: 'Awaiting Payment',
  PAYMENT_INITIATED: 'Payment Initiated',
  PAYMENT_PROCESSING: 'Payment Processing',
  PAYMENT_VERIFIED: 'Payment Verified',
  PAYMENT_FAILED: 'Payment Failed',
  PROCESS: 'Process',
  PROCESSING: 'Processing',
  PROCESSING_NOT_STARTED: 'Processing Not Started',
  COMMISSIONING_STAGE: 'Commissioning Stage',
  DSR_MINTED: 'DSR Minted',
  READY_FOR_PICKUP: 'Ready for Pickup',
  READY_FOR_PICKUP_SELLER: 'Ready for Pickup (Seller)',
  READY_FOR_PICKUP_BUYER: 'Ready for Pickup (Buyer)',
  READY_FOR_PICKUP_PPD: 'Ready for Pickup (PPD)',
  IN_TRANSIT: 'In Transit',
  IN_TRANSIT_PPD: 'In Transit (PPD)',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVER_TO_PPD: 'Deliver to PPD',
  DELIVERED_TO_PPD: 'Delivered to PPD',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
  CANCELED: 'Cancelled',
};

const STATUS_ACRONYMS = new Set(['PPD', 'DSR', 'GOX', 'WTX', 'PO', 'ID', 'BSGP', 'BSPG']);
const STATUS_MINOR_WORDS = new Set(['for', 'to', 'of', 'and', 'in', 'on', 'at', 'by']);

/** Turns raw enum names (READY_FOR_PICKUP_SELLER) into readable text (Ready for Pickup (Seller)). */
const formatStatusLabel = (status: string) => {
  const raw = (status || '').trim();
  if (!raw) return '—';

  const key = raw.toUpperCase().replace(/\s+/g, '_');
  if (STATUS_LABEL[key]) return STATUS_LABEL[key];

  // Leave already-readable values (no underscores, mixed case) untouched.
  if (!raw.includes('_') && raw !== raw.toUpperCase()) return raw;

  return raw
    .split('_')
    .filter(Boolean)
    .map((word, idx) => {
      const upper = word.toUpperCase();
      if (STATUS_ACRONYMS.has(upper)) return upper;
      const lower = word.toLowerCase();
      if (idx > 0 && STATUS_MINOR_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
};

const formatTxHash = (hash: string) => {
  if (!hash) return '—';
  if (hash.length <= 12) return hash;
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
};

const formatDateTime = (isoString: string) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  return (
    date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }) +
    ', ' +
    date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  );
};

const getExplorerUrl = (txHash: string) => {
  if (!txHash) return '';
  return `${EXPLORER_BASE_URL.replace(/\/+$/, '')}/?tab=transactions&transId=${txHash}`;
};

export interface BlockchainApiLog {
  _id: string;
  orderId: string;
  orderStatus: string;
  previousStatus: string;
  changedBy: string;
  txHash: string;
  blockNumber: string;
  createdAt: string;
}

interface NormalizedRow {
  status: string;
  statusLabel: string;
  changedBy: string;
  dateTime: string;
  txHash: string;
  fullTxHash: string;
  block: string;
  explorerUrl: string;
}

const normalizeApiLogs = (logs: BlockchainApiLog[]): NormalizedRow[] =>
  logs.map((log) => ({
    status: log.orderStatus || '—',
    statusLabel: formatStatusLabel(log.orderStatus),
    changedBy: log.changedBy || '—',
    dateTime: formatDateTime(log.createdAt),
    txHash: formatTxHash(log.txHash),
    fullTxHash: log.txHash || '',
    block: log.blockNumber ? `${log.blockNumber}` : '—',
    explorerUrl: getExplorerUrl(log.txHash),
  }));

const copyToClipboard = async (value: string) => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to the legacy path below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

export interface BlockchainDetailsModalProps {
  onClose: () => void;
  logs?: BlockchainApiLog[];
  loading?: boolean;
  /** Shows a copy icon next to each Tx Hash. Opt-in so existing screens stay unchanged. */
  showCopyTxHash?: boolean;
}

export function BlockchainDetailsModal({
  onClose,
  logs,
  loading = false,
  showCopyTxHash = false,
}: BlockchainDetailsModalProps) {
  const rows: NormalizedRow[] = logs && logs.length > 0 ? normalizeApiLogs(logs) : [];

  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const copyResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyResetTimer.current) clearTimeout(copyResetTimer.current);
    },
    []
  );

  const handleCopyTxHash = async (value: string, idx: number) => {
    if (!value) return;
    const copied = await copyToClipboard(value);
    if (!copied) return;
    setCopiedIdx(idx);
    if (copyResetTimer.current) clearTimeout(copyResetTimer.current);
    copyResetTimer.current = setTimeout(() => setCopiedIdx(null), 1500);
  };

  useEffect(() => {
    let root = document.querySelector(
      '[data-blockchain-details-modal-root="true"]'
    ) as HTMLDivElement | null;

    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-blockchain-details-modal-root', 'true');
      document.body.appendChild(root);
    }

    setPortalRoot(root);
  }, []);

  if (!portalRoot) {
    return null;
  }

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 1000001,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '60px',
        paddingBottom: '24px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '900px',
          margin: '0 16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 24px',
            borderBottom: '1px solid #F0F0F0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#F5F5F5',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
              }}
            >
              ⛓
            </span>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#1A1A1A' }}>
                Blockchain Details
              </div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>
                On-chain activity log for this order
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '20px',
              color: '#666',
              lineHeight: 1,
              padding: '4px',
            }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          {loading ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 24px',
                color: '#888',
                fontSize: '14px',
                gap: '10px',
              }}
            >
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  border: '2px solid #E5E7EB',
                  borderTopColor: '#6B7280',
                  borderRadius: '50%',
                  display: 'inline-block',
                  animation: 'spin 0.7s linear infinite',
                }}
              />
              Loading blockchain logs...
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : rows.length === 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 24px',
                color: '#AAA',
                fontSize: '14px',
              }}
            >
              No blockchain records found for this order.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #F0F0F0' }}>
                  {['Status', 'Changed By', 'Date & Time', 'Tx Hash', 'Block', 'Action'].map(
                    (col) => (
                      <th
                        key={col}
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#888',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{
                      borderBottom: idx < rows.length - 1 ? '1px solid #F5F5F5' : 'none',
                      background: idx % 2 === 0 ? '#fff' : '#FAFAFA',
                    }}
                  >
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '13px',
                          fontWeight: 500,
                          color: '#1A1A1A',
                        }}
                      >
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: getStatusDotColor(row.status),
                            flexShrink: 0,
                          }}
                        />
                        {row.statusLabel}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '13px',
                        color: '#444',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.changedBy}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '13px',
                        color: '#444',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.dateTime}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: '12px',
                            color: '#555',
                            background: '#F5F5F5',
                            padding: '2px 8px',
                            borderRadius: '4px',
                          }}
                        >
                          {row.txHash}
                        </span>
                        {showCopyTxHash && row.fullTxHash ? (
                          <button
                            type="button"
                            onClick={() => handleCopyTxHash(row.fullTxHash, idx)}
                            title={copiedIdx === idx ? 'Copied!' : 'Copy Tx Hash'}
                            aria-label={copiedIdx === idx ? 'Copied' : 'Copy Tx Hash'}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '22px',
                              height: '22px',
                              padding: 0,
                              border: 'none',
                              background: 'transparent',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              color: copiedIdx === idx ? '#22C55E' : '#888',
                              flexShrink: 0,
                            }}
                          >
                            {copiedIdx === idx ? (
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            ) : (
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                            )}
                          </button>
                        ) : null}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '13px',
                        color: '#444',
                        fontFamily: 'monospace',
                      }}
                    >
                      {row.block}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {row.explorerUrl ? (
                        <a
                          href={row.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '12px',
                            fontWeight: 500,
                            color: '#2563EB',
                            textDecoration: 'none',
                            padding: '4px 10px',
                            border: '1px solid #BFDBFE',
                            borderRadius: '6px',
                            background: '#EFF6FF',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          View in Explorer
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#BBB' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer note */}
        <div
          style={{
            padding: '12px 24px',
            borderTop: '1px solid #F0F0F0',
            fontSize: '11px',
            color: '#AAA',
            textAlign: 'center',
          }}
        >
          All transactions are recorded on-chain and immutable. Data shown is for display purposes.
        </div>
      </div>
    </div>,
    portalRoot
  );
}

export default BlockchainDetailsModal;
