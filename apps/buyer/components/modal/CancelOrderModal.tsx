'use client';

import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle } from 'lucide-react';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { CANCEL_PURCHASE_ORDER } from '../../graphql/mutation/order';

const CANCEL_REASONS: { value: string; label: string }[] = [
  { value: 'ORDERED_BY_MISTAKE', label: 'Ordered by mistake' },
  { value: 'NO_LONGER_REQUIRED', label: 'No longer required' },
  { value: 'PRICE_ISSUE', label: 'Price issue' },
  { value: 'PRODUCT_ISSUE', label: 'Product issue' },
  { value: 'LOGISTICS_ISSUE', label: 'Logistics issue' },
  { value: 'OTHER', label: 'Other' },
];

interface CancelOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  orderId?: string;
  poId?: string;
}

export default function CancelOrderModal({
  isOpen,
  onClose,
  onSuccess,
  orderId,
  poId,
}: CancelOrderModalProps) {
  const [selectedReason, setSelectedReason] = useState('');
  const [otherText, setOtherText] = useState('');
  const [showValidation, setShowValidation] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const [cancelPurchaseOrder, { loading }] = useMutation(CANCEL_PURCHASE_ORDER);

  if (!isOpen) return null;

  const isOther = selectedReason === 'OTHER';
  const isSubmitDisabled = !selectedReason || (isOther && !otherText.trim());

  const handleConfirm = async () => {
    if (!selectedReason || (isOther && !otherText.trim())) {
      setShowValidation(true);
      return;
    }

    try {
      const variables: any = {
        input: {
          orderId: orderId ?? null,
          reason: selectedReason,
        },
      };
      if (isOther) {
        variables.input.reasonOther = otherText.trim();
      }

      const { data } = await cancelPurchaseOrder({ variables });
      const result = data?.cancelPurchaseOrder;

      if (result?.success) {
        // Persist the success message so it can be shown as a toast after the
        // page reload (the toast itself does not survive a full reload).
        try {
          sessionStorage.setItem(
            'orderCancelSuccess',
            result?.message || 'Order cancelled successfully.'
          );
        } catch {
          // sessionStorage unavailable — ignore
        }
        // Cover the screen with a loading overlay mounted directly on the
        // document body (outside the React tree). A full reload is not
        // instantaneous, so the current view keeps rendering while the new page
        // loads; this overlay stays on top during that window and hides any
        // transient error state until the fresh page is ready.
        try {
          const overlay = document.createElement('div');
          overlay.id = 'order-cancel-reload-overlay';
          overlay.style.cssText = [
            'position:fixed',
            'inset:0',
            'z-index:2147483647',
            'background:#ffffff',
            'display:flex',
            'align-items:center',
            'justify-content:center',
          ].join(';');
          overlay.innerHTML =
            '<div class="spinner-border text-primary" role="status" style="width:2.5rem;height:2.5rem;"><span class="visually-hidden">Loading...</span></div>';
          document.body.appendChild(overlay);
        } catch {
          // DOM unavailable — ignore
        }
        // Reload so the page remounts fresh with the cancelled order.
        window.location.reload();
      } else {
        toast.error(result?.message || 'Failed to cancel order. Please try again.');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to cancel order. Please try again.');
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessDialog(false);
    resetForm();
    onClose();
    try {
      const result: unknown = onSuccess?.();
      if (result instanceof Promise) {
        result.catch((err: any) => {
          console.error('Order refetch after cancellation failed:', err);
        });
      }
    } catch (err: any) {
      console.error('Order refetch after cancellation failed:', err);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setSelectedReason('');
    setOtherText('');
    setShowValidation(false);
  };

  if (showSuccessDialog) {
    return (
      <div
        className="modal show d-block"
        style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancelSuccessModalTitle"
      >
        <div
          className="modal-dialog modal-dialog-centered"
          style={{ maxWidth: '480px' }}
          role="document"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content" style={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 60px rgba(0,0,0,0.18)' }}>
            {/* Header */}
            <div
              className="modal-header"
              style={{ borderBottom: '1px solid #E5E7EB', padding: '18px 24px 14px', alignItems: 'flex-start' }}
            >
              <div className="d-flex align-items-center gap-3">
                <div
                  style={{
                    width: '36px', height: '36px', borderRadius: '8px',
                    background: '#F0FDF4', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0,
                  }}
                >
                  <CheckCircle size={18} color="#16A34A" />
                </div>
                <h5
                  id="cancelSuccessModalTitle"
                  className="mb-0"
                  style={{ fontSize: '16px', fontWeight: 700, color: '#111827', fontFamily: 'DM Sans, sans-serif' }}
                >
                  Order Cancelled Successfully
                </h5>
              </div>
            </div>

            {/* Body */}
            <div className="modal-body" style={{ padding: '20px 24px' }}>
              <p style={{ fontSize: '14px', color: '#111827', marginBottom: '10px', lineHeight: 1.6 }}>
                This order has been cancelled successfully.
              </p>
              <div
                style={{
                  background: '#F9FAFB', border: '1px solid #E5E7EB',
                  borderRadius: '8px', padding: '12px 14px',
                  fontSize: '13px', color: '#374151', lineHeight: 1.6,
                }}
              >
                <p className="mb-1">
                  All connected parties have been notified and associated assignments have been released.
                </p>
                <p className="mb-0">
                  If payment was held in WTX Escrow, the refund process has been initiated.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div
              className="modal-footer"
              style={{ borderTop: '1px solid #E5E7EB', padding: '14px 24px 18px', gap: '10px' }}
            >
              <button
                type="button"
                onClick={handleSuccessClose}
                style={{
                  padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                  fontWeight: 600, cursor: 'pointer', border: '1px solid #D1D5DB',
                  background: '#FFFFFF', color: '#374151', fontFamily: 'DM Sans, sans-serif',
                }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSuccessClose}
                style={{
                  padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                  fontWeight: 600, cursor: 'pointer', border: 'none',
                  background: '#16A34A', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif',
                }}
              >
                View Order
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="modal show d-block"
      style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancelOrderModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        style={{ maxWidth: '480px' }}
        role="document"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content" style={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 60px rgba(0,0,0,0.18)' }}>

          {/* Header */}
          <div
            className="modal-header"
            style={{ borderBottom: '1px solid #E5E7EB', padding: '18px 24px 14px', alignItems: 'flex-start' }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                style={{
                  width: '36px', height: '36px', borderRadius: '8px',
                  background: '#FEF2F2', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                }}
              >
                <AlertTriangle size={18} color="#DC2626" />
              </div>
              <div>
                <h5
                  id="cancelOrderModalTitle"
                  className="mb-0"
                  style={{ fontSize: '16px', fontWeight: 700, color: '#111827', fontFamily: 'DM Sans, sans-serif' }}
                >
                  Cancel Order
                </h5>
                {poId && (
                  <p className="mb-0" style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>
                    PO{poId}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '4px', borderRadius: '6px', color: '#6B7280',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginLeft: 'auto',
              }}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ padding: '20px 24px' }}>

            <p style={{ fontSize: '14px', color: '#111827', marginBottom: '10px', lineHeight: 1.6 }}>
              Are you sure you want to cancel this order?
            </p>

            <div
              style={{
                background: '#F9FAFB', border: '1px solid #E5E7EB',
                borderRadius: '8px', padding: '12px 14px', marginBottom: '14px',
                fontSize: '13px', color: '#374151', lineHeight: 1.6,
              }}
            >
              <p className="mb-1">
                Cancelling this order will <strong>immediately stop all further processing</strong> related to this purchase order.
              </p>
              <p className="mb-0">
                If payment is currently held in WTX Escrow, the funds will be refunded to the buyer after the cancellation is completed.
              </p>
            </div>

            <div
              style={{
                display: 'flex', alignItems: 'flex-start', gap: '8px',
                background: '#FEF2F2', border: '1px solid #FECACA',
                borderRadius: '6px', padding: '10px 12px', marginBottom: '18px',
                fontSize: '12px', color: '#991B1B',
              }}
            >
              <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>This action cannot be undone.</span>
            </div>

            {/* Reason selector */}
            <div>
              <label
                style={{
                  display: 'block', fontSize: '13px', fontWeight: 700,
                  color: '#111827', marginBottom: '10px', fontFamily: 'DM Sans, sans-serif',
                }}
              >
                Reason <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div
                style={{
                  display: 'flex', flexDirection: 'column', gap: '6px',
                  ...(showValidation && !selectedReason
                    ? { outline: '2px solid #DC2626', borderRadius: '8px', padding: '4px' }
                    : {}),
                }}
              >
                {CANCEL_REASONS.map((reason) => (
                  <label
                    key={reason.value}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '9px 12px', borderRadius: '7px', cursor: 'pointer',
                      border: selectedReason === reason.value ? '1px solid #1D4ED8' : '1px solid #E5E7EB',
                      background: selectedReason === reason.value ? '#EFF6FF' : '#FFFFFF',
                      transition: 'border-color 0.15s, background 0.15s',
                      fontSize: '13px', color: '#111827',
                    }}
                  >
                    <input
                      type="radio"
                      name="cancelOrderReason"
                      value={reason.value}
                      checked={selectedReason === reason.value}
                      onChange={() => {
                        setSelectedReason(reason.value);
                        setShowValidation(false);
                      }}
                      style={{ accentColor: '#1D4ED8', width: '14px', height: '14px', flexShrink: 0 }}
                    />
                    <span style={{ fontWeight: selectedReason === reason.value ? 600 : 400 }}>
                      {reason.label}
                    </span>
                  </label>
                ))}
              </div>
              {showValidation && !selectedReason && (
                <p style={{ fontSize: '12px', color: '#DC2626', marginTop: '6px', marginBottom: 0 }}>
                  Please select a reason to continue.
                </p>
              )}

              {/* Other free-text field */}
              {isOther && (
                <div style={{ marginTop: '10px' }}>
                  <label
                    style={{
                      display: 'block', fontSize: '12px', fontWeight: 600,
                      color: '#374151', marginBottom: '6px', fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    Describe your reason <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <textarea
                    value={otherText}
                    onChange={(e) => setOtherText(e.target.value)}
                    placeholder="Please describe your reason for cancellation..."
                    rows={3}
                    style={{
                      width: '100%', borderRadius: '7px', padding: '9px 12px',
                      fontSize: '13px', color: '#111827', lineHeight: 1.5,
                      border: showValidation && !otherText.trim() ? '1px solid #DC2626' : '1px solid #E5E7EB',
                      outline: 'none', resize: 'vertical', fontFamily: 'DM Sans, sans-serif',
                    }}
                  />
                  {showValidation && !otherText.trim() && (
                    <p style={{ fontSize: '12px', color: '#DC2626', marginTop: '4px', marginBottom: 0 }}>
                      Please describe your reason to continue.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className="modal-footer"
            style={{ borderTop: '1px solid #E5E7EB', padding: '14px 24px 18px', gap: '10px' }}
          >
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              style={{
                padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: 'pointer', border: '1px solid #D1D5DB',
                background: '#FFFFFF', color: '#374151', fontFamily: 'DM Sans, sans-serif',
              }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading || isSubmitDisabled}
              style={{
                padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: (loading || isSubmitDisabled) ? 'not-allowed' : 'pointer',
                border: 'none', background: (loading || isSubmitDisabled) ? '#FCA5A5' : '#DC2626',
                color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif',
                display: 'flex', alignItems: 'center', gap: '6px',
                opacity: (loading || isSubmitDisabled) ? 0.7 : 1,
              }}
            >
              {loading && (
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                  style={{ width: '13px', height: '13px', borderWidth: '2px' }}
                />
              )}
              {loading ? 'Cancelling...' : 'Cancel Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
