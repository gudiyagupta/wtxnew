'use client';
import React, { useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { EXTRACT_QUOTE_FROM_DOCUMENT } from 'apps/seller/graphql/mutation/rfq';
import ExtractedDetailsTable from './ExtractedDetailsTable';

type SmartFillState = 'idle' | 'uploading' | 'success' | 'error' | 'applied';

interface SmartFillCardProps {
  onApply: (data: any | null) => void;
  onDismiss: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const SmartFillCard = ({ onApply, onDismiss }: SmartFillCardProps) => {
  const [state, setState] = useState<SmartFillState>('idle');
  const [filename, setFilename] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [extractedData, setExtractedData] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedAttrs, setEditedAttrs] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [extractMutation] = useMutation(EXTRACT_QUOTE_FROM_DOCUMENT);

  const handleFileSelect = async (file: File) => {
    if (!ALLOWED_MIME.includes(file.type)) {
      setErrorMessage('Only PDF or DOCX files are supported.');
      setState('error');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage('File exceeds the 10 MB limit.');
      setState('error');
      return;
    }

    setFilename(file.name);
    setState('uploading');

    try {
      const { data } = await extractMutation({
        variables: { file },
        context: { clientName: 'upload' },
      });

      const result = data?.extractQuoteFromDocument;
      if (!result?.success) {
        setErrorMessage(result?.message || 'Extraction failed. Please try again.');
        setState('error');
        return;
      }

      const attrs = result.data?.tradeAttributes || {};
      setExtractedData(result.data);
      setEditedAttrs(typeof attrs === 'object' ? attrs : {});
      setState('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'AI extraction unavailable. Please fill manually.');
      setState('error');
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleApply = () => {
    const dataToApply = {
      ...extractedData,
      tradeAttributes: editMode ? editedAttrs : extractedData?.tradeAttributes,
    };
    onApply(dataToApply);
    setState('applied');
  };

  const handleUndo = () => {
    onApply(null);
    setState('idle');
    setExtractedData(null);
    setFilename('');
  };

  const handleRetry = () => {
    setState('idle');
    setFilename('');
    setExtractedData(null);
    setErrorMessage('');
  };

  const tradeAttrs =
    editMode
      ? editedAttrs
      : typeof extractedData?.tradeAttributes === 'object'
      ? extractedData.tradeAttributes
      : {};

  const appliedAttrEntries = Object.entries(tradeAttrs).filter(([, v]) => v && String(v).trim());

  return (
    <div className="card mb-3" style={{ border: '1px solid #d0e4f4' }}>
      <div className="card-body p-3">
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center gap-2">
            <span style={{ color: '#0088FF', fontSize: '1.1rem' }}>★</span>
            <span className="fw-semibold" style={{ color: '#183B59' }}>
              Smart Fill
            </span>
            <span className="badge text-bg-success" style={{ fontSize: '0.7rem' }}>
              Recommended
            </span>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss Smart Fill"
            onClick={onDismiss}
          />
        </div>

        {/* ── IDLE ── */}
        {state === 'idle' && (
          <>
            <p className="text-muted small mb-2">
              Upload a sales contract or spec sheet to auto-fill product details.
            </p>
            <div
              className="border rounded p-3 text-center mb-2"
              style={{ borderColor: '#93c5fd', cursor: 'pointer', background: '#f0f7ff', borderStyle: 'dashed' }}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
            >
              <div style={{ fontSize: '1.4rem', color: '#183B59', marginBottom: '4px' }}>↑</div>
              <span className="small fw-medium" style={{ color: '#183B59' }}>
                Upload Document
              </span>
              <p className="text-muted mb-0" style={{ fontSize: '0.72rem' }}>
                PDF or DOCX · Max 10 MB
              </p>
            </div>
            <ul className="list-unstyled mb-0" style={{ fontSize: '0.78rem', color: '#555' }}>
              <li>✓ Extract quality specs</li>
              <li>✓ Extract packing details</li>
              <li>✓ Extract certifications &amp; notes</li>
            </ul>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
                e.target.value = '';
              }}
            />
          </>
        )}

        {/* ── UPLOADING ── */}
        {state === 'uploading' && (
          <div className="text-center py-2">
            <div
              className="spinner-border mb-2"
            style={{ color: '#0088FF' }}
              role="status"
              style={{ width: '2rem', height: '2rem' }}
            >
              <span className="visually-hidden">Analyzing...</span>
            </div>
            <p className="small mb-1 fw-medium">Analyzing document...</p>
            <p className="text-muted mb-2" style={{ fontSize: '0.78rem' }}>
              {filename}
            </p>
            <div className="progress" style={{ height: '4px' }}>
              <div
                className="progress-bar progress-bar-striped progress-bar-animated"
                style={{ width: '100%', background: '#0088FF' }}
              />
            </div>
          </div>
        )}

        {/* ── SUCCESS ── */}
        {state === 'success' && extractedData && (
          <>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-semibold">Extracted Details</span>
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {filename}
                </span>
                <span className="badge text-bg-success" style={{ fontSize: '0.7rem' }}>
                  Ready
                </span>
              </div>
            </div>
            <hr className="my-2" />
            <ExtractedDetailsTable
              attributes={tradeAttrs}
              keywords={extractedData.keywords || []}
              editable={editMode}
              onChange={(key, value) =>
                setEditedAttrs((prev) => ({ ...prev, [key]: value }))
              }
            />
            <div className="d-grid gap-2 mt-3">
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: '#0088FF', color: '#fff', fontWeight: 500 }}
                onClick={handleApply}
              >
                Apply to Quote
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setEditMode((prev) => !prev)}
              >
                {editMode ? 'Done Editing' : 'Edit'}
              </button>
            </div>
          </>
        )}

        {/* ── ERROR ── */}
        {state === 'error' && (
          <div>
            <div className="alert alert-danger d-flex align-items-start gap-2 py-2 mb-2">
              <span style={{ fontSize: '1rem' }}>⚠</span>
              <span className="small">{errorMessage}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={handleRetry}
              >
                Try again
              </button>
              <button
                type="button"
                className="btn btn-sm btn-link p-0 text-muted"
                onClick={onDismiss}
              >
                Enter manually
              </button>
            </div>
          </div>
        )}

        {/* ── APPLIED ── */}
        {state === 'applied' && (
          <div>
            <div className="alert alert-success py-2 mb-2 small">
              ✓ Smart Fill applied successfully
            </div>
            {appliedAttrEntries.length > 0 && (
              <div className="d-flex flex-wrap gap-1 mb-2">
                {appliedAttrEntries.map(([key]) => (
                  <span
                    key={key}
                    className="badge bg-secondary"
                    style={{ fontSize: '0.72rem' }}
                  >
                    {key}
                  </span>
                ))}
              </div>
            )}
            <button
              type="button"
              className="btn btn-sm btn-link p-0 text-muted"
              onClick={handleUndo}
            >
              Undo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartFillCard;
