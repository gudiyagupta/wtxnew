'use client';

import React from 'react';
import { XCircle, CheckCircle, Scale } from 'lucide-react';

interface OrderCancelledBannerProps {
  order: any;
}

function formatDatetime(isoString?: string | null): string {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).replace(',', '');
}

function formatCancelReason(cancelReason?: string | null, cancelReasonOther?: string | null): string {
  if (!cancelReason) return 'N/A';
  if (cancelReason === 'OTHER') return cancelReasonOther || 'N/A';
  return cancelReason
    .split('_')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export default function OrderCancelledBanner({ order }: OrderCancelledBannerProps) {
  if (!order) return null;

  const refundStatus = order.refundStatus;
  const orderStatus = order.orderStatus;

  const isDisputed = orderStatus === 'DISPUTED';
  const isRefundFlow =
    refundStatus === 'REFUND_INITIATED' || refundStatus === 'REFUNDED';

  // Full dispute card shows only while the dispute is open (not yet refunded).
  const showDisputedBanner = isDisputed && !isRefundFlow;
  // Refund/cancel card; title switches to "Order Disputed" when the order was disputed.
  const showCancelledBanner = isRefundFlow;

  if (!showCancelledBanner && !showDisputedBanner) return null;

  if (showCancelledBanner) {
    const isRefunded = refundStatus === 'REFUNDED';

    const colors = isRefunded
      ? { bg: '#E8F5E9', border: '#A5D6A7', text: '#2E7D32' }
      : { bg: '#FFF8E1', border: '#FFD54F', text: '#F57F17' };

    const message = isRefunded
      ? 'Order has been cancelled. Your payment has been refunded.'
      : 'Order has been cancelled. Your refund is in process.';

    const Icon = isRefunded ? CheckCircle : XCircle;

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
        {/* Title row */}
        <div className="d-flex align-items-center gap-2" style={{ marginBottom: '8px' }}>
          <Icon size={18} color={colors.text} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '14px', fontWeight: 700, color: colors.text, fontFamily: 'DM Sans, sans-serif' }}>
            {isDisputed ? 'Order Disputed' : 'Order Cancelled'}
          </span>
        </div>

        {/* Message */}
        <p style={{ fontSize: '13px', color: colors.text, marginBottom: (order.cancelReason || order.cancelledAt) ? '10px' : 0, lineHeight: 1.5 }}>
          {message}
        </p>

        {(order.cancelReason || order.cancelledAt) && (
          <>
            {/* Divider */}
            <div style={{ borderTop: `1px solid ${colors.border}`, marginBottom: '10px' }} />

            {/* Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {order.cancelReason && (
                <div className="d-flex justify-content-between">
                  <span style={{ fontSize: '12px', color: colors.text, fontWeight: 600 }}>
                    Reason
                  </span>
                  <span style={{ fontSize: '12px', color: colors.text }}>
                    {formatCancelReason(order.cancelReason, order.cancelReasonOther)}
                  </span>
                </div>
              )}
              {order.cancelledAt && (
                <div className="d-flex justify-content-between">
                  <span style={{ fontSize: '12px', color: colors.text, fontWeight: 600 }}>
                    Cancelled On
                  </span>
                  <span style={{ fontSize: '12px', color: colors.text }}>
                    {formatDatetime(order.cancelledAt)}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  if (showDisputedBanner) {
    const colors = { bg: '#FFF3CD', border: '#FFD54F', titleText: '#E65100', bodyText: '#F57F17' };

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
        {/* Title row */}
        <div className="d-flex align-items-center gap-2" style={{ marginBottom: '8px' }}>
          <Scale size={18} color={colors.titleText} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '14px', fontWeight: 700, color: colors.titleText, fontFamily: 'DM Sans, sans-serif' }}>
            Order Disputed
          </span>
        </div>

        {/* Message */}
        <p style={{ fontSize: '13px', color: colors.bodyText, marginBottom: '10px', lineHeight: 1.5 }}>
          The current order is disputed. Please contact World TradeX Support.
        </p>

        {/* Divider */}
        <div style={{ borderTop: `1px solid ${colors.border}`, marginBottom: '10px' }} />

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {(order.zendeskTicketId || order.disputeId) && (
            <div className="d-flex gap-3">
              <span style={{ fontSize: '12px', color: colors.bodyText, fontWeight: 600, minWidth: '110px' }}>
                {order.zendeskTicketId ? 'Zendesk ID' : 'Dispute ID'}
              </span>
              {order.zendeskTicketId ? (
                <span
                  onClick={() => { window.location.href = `/app/disputes/${order.zendeskTicketId}`; }}
                  style={{ fontSize: '12px', color: colors.bodyText, cursor: 'pointer', textDecoration: 'underline' }}
                >
                  #{order.zendeskTicketId}
                </span>
              ) : (
                <span style={{ fontSize: '12px', color: colors.bodyText }}>
                  #{order.disputeId}
                </span>
              )}
            </div>
          )}
          {order.disputeStatus && (
            <div className="d-flex gap-3">
              <span style={{ fontSize: '12px', color: colors.bodyText, fontWeight: 600, minWidth: '110px' }}>
                Status
              </span>
              <span style={{ fontSize: '12px', color: colors.bodyText }}>
                {order.disputeStatus.charAt(0).toUpperCase() + order.disputeStatus.slice(1)}
              </span>
            </div>
          )}
          {order.disputedAt && (
            <div className="d-flex gap-3">
              <span style={{ fontSize: '12px', color: colors.bodyText, fontWeight: 600, minWidth: '110px' }}>
                Raised On
              </span>
              <span style={{ fontSize: '12px', color: colors.bodyText }}>
                {formatDatetime(order.disputedAt)}
              </span>
            </div>
          )}
        </div>

        {/* View Dispute button */}
        {order.zendeskTicketId && (
          <div style={{ marginTop: '12px' }}>
            <button
              type="button"
              onClick={() => { window.location.href = `/app/disputes/${order.zendeskTicketId}`; }}
              style={{
                padding: '7px 16px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: 'pointer', border: `1px solid ${colors.border}`,
                background: colors.bg, color: colors.titleText, fontFamily: 'DM Sans, sans-serif',
              }}
            >
              View Dispute
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}
