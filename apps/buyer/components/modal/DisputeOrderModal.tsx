'use client';

import React from 'react';
import { X, Scale } from 'lucide-react';

interface DisputeOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: () => void;
  loading?: boolean;
  poId?: string;
}

export default function DisputeOrderModal({
  isOpen,
  onClose,
  onProceed,
  loading = false,
  poId,
}: DisputeOrderModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="modal show d-block"
      style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="disputeOrderModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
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
                  background: '#FFFBEB', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                }}
              >
                <Scale size={18} color="#D97706" />
              </div>
              <div>
                <h5
                  id="disputeOrderModalTitle"
                  className="mb-0"
                  style={{ fontSize: '16px', fontWeight: 700, color: '#111827', fontFamily: 'DM Sans, sans-serif' }}
                >
                  Dispute Order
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
              onClick={onClose}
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
          <div className="modal-body" style={{ padding: '20px 24px', maxHeight: '60vh', overflowY: 'auto' }}>
            <p style={{ fontSize: '14px', color: '#111827', marginBottom: '8px', lineHeight: 1.6 }}>
              Are you sure you want to dispute this order?
            </p>
            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '16px', lineHeight: 1.6 }}>
              Once disputed, all active order actions will be suspended and the dispute team will review your request.
            </p>

            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '10px', lineHeight: 1.6 }}>
              This order can no longer be cancelled because operational activities have already begun.
            </p>
            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '6px', lineHeight: 1.6 }}>
              Examples may include:
            </p>
            <ul style={{ fontSize: '13px', color: '#374151', marginBottom: '16px', paddingLeft: '20px', lineHeight: 1.6 }}>
              <li>Goods are already in transit</li>
              <li>Materials have been delivered to the PPD</li>
              <li>Product processing has started</li>
              <li>Logistics resources have already been allocated</li>
            </ul>
            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '6px', lineHeight: 1.6 }}>
              By proceeding:
            </p>
            <ul style={{ fontSize: '13px', color: '#374151', marginBottom: '0', paddingLeft: '20px', lineHeight: 1.6 }}>
              <li>The order will be marked as Disputed</li>
              <li>Escrow funds will remain on hold until the dispute is resolved</li>
              <li>Future payouts will be paused where possible</li>
              <li>You will be redirected to the Dispute page to provide dispute details and supporting evidence</li>
              <li>The WTX team will review the dispute and determine the appropriate resolution</li>
            </ul>
          </div>

          {/* Footer */}
          <div
            className="modal-footer"
            style={{ borderTop: '1px solid #E5E7EB', padding: '14px 24px 18px', gap: '10px' }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: 'pointer', border: '1px solid #D1D5DB',
                background: '#FFFFFF', color: '#374151', fontFamily: 'DM Sans, sans-serif',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onProceed}
              disabled={loading}
              style={{
                padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
                fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                border: '1px solid #D97706', background: loading ? '#FEF3C7' : '#FFFBEB',
                color: '#92400E', fontFamily: 'DM Sans, sans-serif',
                display: 'flex', alignItems: 'center', gap: '6px',
                opacity: loading ? 0.8 : 1,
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
              {loading ? 'Processing...' : 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
