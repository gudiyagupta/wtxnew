'use client';

import React from 'react';
import { XCircle, CheckCircle, Scale } from 'lucide-react';
import { isCancelledOrDisputed, normalizeOrderStatus } from 'apps/seller/utils/orderStatus';

interface OrderStatusBannerProps {
  order: any;
}

// Format an ISO 8601 string to "d MMM yyyy, hh:mm a" in local time
// (guide §4.5). Returns 'N/A' for missing / invalid values.
function formatDatetime(isoString?: string | null): string {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date
    .toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .replace(',', '');
}

// OTHER -> free text, otherwise SCREAMING_SNAKE_CASE -> Title Case (guide §4.3).
function formatCancelReason(
  cancelReason?: string | null,
  cancelReasonOther?: string | null
): string | null {
  if (cancelReason === 'OTHER') {
    return cancelReasonOther && cancelReasonOther.trim()
      ? cancelReasonOther
      : null;
  }
  if (cancelReason && cancelReason.trim()) {
    return cancelReason
      .split('_')
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
  return null;
}

// Fall back to the earliest changeLog entry with orderStatus == CANCELLED
// when cancelledAt is absent (guide §4.3 / §2.1).
function resolveCancelledAt(order: any): string | null {
  if (order?.cancelledAt) return order.cancelledAt;
  const changeLog = Array.isArray(order?.changeLog) ? order.changeLog : [];
  const cancelledEntries = changeLog
    .filter((entry: any) => normalizeOrderStatus(entry?.orderStatus) === 'CANCELLED' && entry?.timestamp)
    .sort(
      (a: any, b: any) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  return cancelledEntries.length > 0 ? cancelledEntries[0].timestamp : null;
}

interface MetaRow {
  label: string;
  value: string;
}

function MetaSection({ rows, color }: { rows: MetaRow[]; color: string; border?: string }) {
  if (rows.length === 0) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {rows.map((row) => (
        <div className="d-flex gap-3" key={row.label}>
          <span
            style={{
              fontSize: '12px',
              color,
              fontWeight: 600,
              minWidth: '110px',
            }}
          >
            {row.label}
          </span>
          <span style={{ fontSize: '12px', color }}>{row.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function OrderStatusBanner({ order }: OrderStatusBannerProps) {
  if (!order) return null;

  const orderStatus = order.orderStatus;
  const refundStatus = order.refundStatus;
  const normalisedStatus = normalizeOrderStatus(orderStatus);

  const showCancelled =
    normalisedStatus === 'CANCELLED' || normalisedStatus === 'CANCEL';
  const showDisputed = normalisedStatus === 'DISPUTED';
  const hasRefundState =
    refundStatus === 'REFUND_INITIATED' || refundStatus === 'REFUNDED';

  // shouldShow = isCancelledOrDisputed OR refundStatus is set (guide §4.2).
  if (!isCancelledOrDisputed(orderStatus) && !hasRefundState) {
    return null;
  }

  if ((showCancelled || hasRefundState) && !showDisputed) {
    const isRefunded = refundStatus === 'REFUNDED';

    const colors = isRefunded
      ? { bg: '#E8F5E9', border: '#66BB6A', text: '#2E7D32' }
      : { bg: '#FFF8E1', border: '#FFD54F', text: '#F57F17' };

    const message = isRefunded
      ? 'Order has been cancelled. Your payment has been refunded.'
      : refundStatus === 'REFUND_INITIATED'
        ? 'Order has been cancelled. Your refund is in process.'
        : 'This order has been cancelled by the buyer.';

    const Icon = isRefunded ? CheckCircle : XCircle;

    const reason = formatCancelReason(order.cancelReason, order.cancelReasonOther);
    const cancelledOn = resolveCancelledAt(order);

    const rows: MetaRow[] = [];
    if (reason) rows.push({ label: 'Reason', value: reason });
    if (cancelledOn) rows.push({ label: 'Cancelled On', value: formatDatetime(cancelledOn) });

    return (
      <div
        style={{
          background: colors.bg,
          border: `1px solid ${colors.border}`,
          borderRadius: '10px',
          padding: '14px 18px',
          marginBottom: '16px',
        }}
      >
        <div className="d-flex align-items-center gap-2" style={{ marginBottom: '8px' }}>
          <Icon size={18} color={colors.text} style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: colors.text,
              fontFamily: 'DM Sans, sans-serif',
            }}
          >
            Order Cancelled
          </span>
        </div>

        <p style={{ fontSize: '13px', color: colors.text, marginBottom: rows.length ? '10px' : '0', lineHeight: 1.5 }}>
          {message}
        </p>

        {rows.length > 0 && (
          <div style={{ borderTop: `1px solid ${colors.border}`, marginBottom: '10px' }} />
        )}

        <MetaSection rows={rows} color={colors.text} />
      </div>
    );
  }

  if (showDisputed) {
    const colors = {
      bg: '#FFF3CD',
      border: '#FFD54F',
      titleText: '#E65100',
      bodyText: '#F57F17',
    };

    const capitalisedStatus =
      order.disputeStatus && order.disputeStatus.trim()
        ? order.disputeStatus.charAt(0).toUpperCase() +
          order.disputeStatus.slice(1).toLowerCase()
        : null;

    const rows: MetaRow[] = [];
    if (order.disputeId && String(order.disputeId).trim()) {
      rows.push({ label: 'Dispute ID', value: `#${order.disputeId}` });
    }
    if (capitalisedStatus) rows.push({ label: 'Status', value: capitalisedStatus });
    if (order.disputedAt) rows.push({ label: 'Raised On', value: formatDatetime(order.disputedAt) });

    return (
      <div
        style={{
          background: colors.bg,
          border: `1px solid ${colors.border}`,
          borderRadius: '10px',
          padding: '14px 18px',
          marginBottom: '16px',
        }}
      >
        <div className="d-flex align-items-center gap-2" style={{ marginBottom: '8px' }}>
          <Scale size={18} color={colors.titleText} style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: colors.titleText,
              fontFamily: 'DM Sans, sans-serif',
            }}
          >
            Order Under Dispute
          </span>
        </div>

        <p style={{ fontSize: '13px', color: colors.bodyText, marginBottom: rows.length ? '10px' : '0', lineHeight: 1.5 }}>
          The current order is disputed. Please contact World TradeX Support.
        </p>

        {rows.length > 0 && (
          <div style={{ borderTop: `1px solid ${colors.border}`, marginBottom: '10px' }} />
        )}

        <MetaSection rows={rows} color={colors.bodyText} />
      </div>
    );
  }

  return null;
}
