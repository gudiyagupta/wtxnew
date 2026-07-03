'use client';
import React, { useRef, useState } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import styles from './upload-trade-document-modal.module.css';

export const DOCUMENT_TYPES = [
  { value: 'commercial_invoice',   label: 'Commercial Invoice' },
  { value: 'certificate_of_origin', label: 'Certificate of Origin' },
  { value: 'packing_list',         label: 'Packing List' },
  { value: 'pro_forma_invoice',    label: 'Pro Forma Invoice' },
  { value: 'export_declaration',   label: 'Export Declaration' },
  { value: 'other_customs',        label: 'Other Customs Document' },
];

export type UploadTradeDocumentPayload = {
  documentType: string;
  file: File;
  notes: string;
  orderType?: string;
};

type Props = {
  onClose: () => void;
  onUpload: (payload: UploadTradeDocumentPayload) => Promise<void> | void;
};

export function UploadTradeDocumentModal({ onClose, onUpload }: Props) {
  const [documentType, setDocumentType] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_SIZE_MB = 5;

  const handleFile = (f: File) => {
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`File size exceeds ${MAX_SIZE_MB} MB. Please upload a smaller file.`);
      return;
    }
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleFile(dropped);
  };

  const handleSubmit = async () => {
    if (!documentType || !file) return;
    setIsSubmitting(true);
    try {
      await onUpload({ documentType, file, notes });
      onClose();
    } catch {
      // error toast already shown by upload handler; keep modal open
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = !!documentType && !!file && !isSubmitting;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} role="dialog" aria-modal="true">

        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Upload Trade Document</h2>
          <button className={styles.closeBtn} onClick={onClose} type="button" aria-label="Close">
            <X size={13} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>

          {/* Document Type */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              Document Type <span className={styles.required}>*</span>
            </label>
            <select
              className={styles.select}
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            >
              <option value="">Select document type...</option>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              File <span className={styles.required}>*</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.txt"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) handleFile(f);
              }}
            />
            {file ? (
              <div className={styles.uploadedFile}>
                <FileText size={15} />
                <span>{file.name}</span>
                <button
                  type="button"
                  className={styles.removeFile}
                  onClick={() => setFile(null)}
                  aria-label="Remove file"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div
                className={`${styles.uploadZone} ${isDragging ? styles.uploadZoneDragging : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <div className={styles.uploadIconWrap}>
                  <Upload size={28} strokeWidth={1.5} />
                </div>
                <p className={styles.uploadText}>Click to upload or drag and drop</p>
                <p className={styles.uploadHint}>PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, JPEG, TXT — max 5 MB</p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              Notes <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              className={styles.textarea}
              placeholder="Add any notes about this document..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button className={styles.cancelBtn} type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className={styles.submitBtn}
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {isSubmitting ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>

      </div>
    </div>
  );
}
