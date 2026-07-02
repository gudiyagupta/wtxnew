'use client';
import React, { useState } from 'react';
import toast from 'react-hot-toast';

export interface ReportReason {
  value: string;
  label: string;
}

export const DEFAULT_REPORT_REASONS: ReportReason[] = [
  { value: 'HARASSMENT', label: 'Harassment or bullying' },
  { value: 'SPAM', label: 'Spam' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate content' },
  { value: 'SCAM_OR_FRAUD', label: 'Scam or fraud' },
  { value: 'OTHER', label: 'Other' },
];

export interface ReportMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Text of the message being reported, shown as a preview (truncated to 120 chars) */
  messagePreview?: string;
  /** Display name of the user being reported */
  reportedUserName?: string;
  /** Override the default list of report reasons */
  reasons?: ReportReason[];
  /**
   * Called with the selected reason and concern text.
   * Return true on success (modal shows a toast and closes) or false to keep it open.
   */
  onSubmit: (data: { reason: string; concern: string }) => Promise<boolean>;
}

export const ReportMessageModal: React.FC<ReportMessageModalProps> = ({
  isOpen,
  onClose,
  messagePreview,
  reportedUserName,
  reasons = DEFAULT_REPORT_REASONS,
  onSubmit,
}) => {
  const [reason, setReason] = useState('');
  const [concern, setConcern] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const preview = messagePreview
    ? messagePreview.length > 120
      ? `${messagePreview.substring(0, 120)}...`
      : messagePreview
    : '';

  const resetAndClose = () => {
    setReason('');
    setConcern('');
    onClose();
  };

  const handleClose = () => {
    if (submitting) return;
    resetAndClose();
  };

  const handleSubmit = async () => {
    if (!reason) {
      toast.error('Please select a reason for the report');
      return;
    }
    if (!concern.trim()) {
      toast.error('Please describe your concern');
      return;
    }

    try {
      setSubmitting(true);
      const success = await onSubmit({ reason, concern: concern.trim() });
      if (success) {
        toast.success('Report submitted successfully');
        resetAndClose();
      }
    } catch (error) {
      console.error('Failed to submit report:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080', zIndex: 1060 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reportMessageModalTitle"
      onClick={handleClose}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="reportMessageModalTitle">
              <i className="bi bi-flag me-2 text-danger"></i>
              Report Message
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={handleClose}
              disabled={submitting}
            ></button>
          </div>
          <div className="modal-body">
            {/* Reported message preview */}
            {(preview || reportedUserName) && (
              <div
                className="mb-3"
                style={{
                  backgroundColor: '#f8f9fa',
                  borderLeft: '3px solid #dc3545',
                  borderRadius: '6px',
                  padding: '10px 12px',
                }}
              >
                {reportedUserName && (
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#495057', marginBottom: '4px' }}>
                    {reportedUserName}
                  </div>
                )}
                {preview && (
                  <div style={{ fontSize: '13px', color: '#6c757d' }}>{preview}</div>
                )}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label" style={{ fontSize: '14px', fontWeight: 600 }}>
                Reason <span className="text-danger">*</span>
              </label>
              <select
                className="form-select"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={submitting}
              >
                <option value="">Select a reason</option>
                {reasons.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-1">
              <label className="form-label" style={{ fontSize: '14px', fontWeight: 600 }}>
                Describe your concern <span className="text-danger">*</span>
              </label>
              <textarea
                className="form-control"
                rows={4}
                maxLength={500}
                placeholder="Tell us what's wrong with this message..."
                value={concern}
                onChange={(e) => setConcern(e.target.value)}
                disabled={submitting}
              />
              <small className="text-muted">{concern.length}/500</small>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Submitting...
                </>
              ) : (
                'Submit Report'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportMessageModal;
