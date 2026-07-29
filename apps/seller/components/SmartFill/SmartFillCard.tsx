'use client';
import React, { useMemo, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { EXTRACT_QUOTE_FROM_DOCUMENT } from 'apps/seller/graphql/mutation/rfq';
import ExtractedDetailsTable from './ExtractedDetailsTable';
import type {
  SmartFillResultPayload,
  SmartFillDataPayload,
  SmartFillStringField,
  SmartFillNumericField,
  SmartFillTradeAttributeMap,
  SmartFillConflict,
} from './types';

type SmartFillState = 'idle' | 'uploading' | 'success' | 'error' | 'applied';

function toUserWarning(w: string): string | null {
  const truncMatch = w.match(/^truncated_to_(\d+)_pages$/);
  if (truncMatch) return `Only the first ${truncMatch[1]} pages were analyzed.`;
  // Human-readable warnings (containing whitespace) are surfaced as-is;
  // unknown snake_case codes are internal and hidden from users.
  if (/\s/.test(w.trim())) return w.trim();
  return null;
}

interface SmartFillCardProps {
  onApply: (data: SmartFillDataPayload | null) => void;
  onDismiss: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
];

const SOURCE_TYPE_LABEL: Record<string, string> = {
  pdf_digital: 'Digital PDF',
  pdf_scanned: 'Scanned PDF',
  docx: 'DOCX',
  image: 'Image',
};

const TIER_BADGE: Record<string, { label: string; bg: string; fg: string }> = {
  auto_fill: { label: 'High confidence', bg: '#d1e7dd', fg: '#0f5132' },
  needs_review: { label: 'Review', bg: '#fff3cd', fg: '#664d03' },
  manual_required: { label: 'Manual', bg: '#f8d7da', fg: '#842029' },
};

const SmartFillCard = ({ onApply, onDismiss }: SmartFillCardProps) => {
  const [state, setState] = useState<SmartFillState>('idle');
  const [filename, setFilename] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [extracted, setExtracted] = useState<SmartFillResultPayload | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedAttrs, setEditedAttrs] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [extractMutation] = useMutation(EXTRACT_QUOTE_FROM_DOCUMENT);

  const handleFileSelect = async (file: File) => {
    if (!ALLOWED_MIME.includes(file.type)) {
      setErrorMessage('Only PDF, DOCX, PNG or JPEG files are supported.');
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

      const result: SmartFillResultPayload | null = data?.extractQuoteFromDocument ?? null;
      if (!result?.success) {
        setErrorMessage(result?.message || 'Extraction failed. Please try again.');
        setState('error');
        return;
      }

      setExtracted(result);
      const attrs = result.data?.tradeAttributes || {};
      setEditedAttrs(flattenTradeAttrValues(attrs));
      setState('success');

      const userWarnings = (result.warnings ?? [])
        .map(toUserWarning)
        .filter((msg): msg is string => Boolean(msg));
      userWarnings.forEach((msg) =>
        toast(msg, { icon: '⚠️', duration: 5000 })
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMessage(msg || 'AI extraction unavailable. Please fill manually.');
      setState('error');
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  // Any warning the analysis returns means the document could not be read
  // cleanly — a wrong/invalid file, not a quote, a partial read. Whatever was
  // extracted is not trustworthy enough to push into the quote, so
  // "Apply to Quote" is disabled. This is the same list that is toasted on
  // upload (internal snake_case codes stay hidden and do not gate).
  const userWarnings = useMemo(
    () =>
      (extracted?.warnings ?? [])
        .map(toUserWarning)
        .filter((msg): msg is string => Boolean(msg)),
    [extracted]
  );
  const isFlagged = userWarnings.length > 0;

  const handleApply = () => {
    // Guard, not just a disabled button: a flagged document must never be
    // marked as applied.
    if (isFlagged) {
      return;
    }
    if (!extracted?.data) {
      onApply(null);
      setState('applied');
      return;
    }
    const payload = editMode
      ? mergeEditedAttrs(extracted.data, editedAttrs)
      : extracted.data;
    onApply(payload);
    setState('applied');
  };

  const handleUndo = () => {
    onApply(null);
    setState('idle');
    setExtracted(null);
    setFilename('');
  };

  const handleRetry = () => {
    setState('idle');
    setFilename('');
    setExtracted(null);
    setErrorMessage('');
  };

  const handleReplace = () => {
    setState('idle');
    setFilename('');
    setExtracted(null);
    setErrorMessage('');
    setEditMode(false);
    setEditedAttrs({});
    setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const tradeAttrs = extracted?.data?.tradeAttributes ?? {};
  const keywords = extracted?.data?.keywords ?? [];
  const conflicts = extracted?.data?.conflictsDetected ?? [];
  const meta = extracted?.data?.meta;
  const tierSummary = meta?.tierSummary;
  const appliedAttrLabels = useMemo(
    () => visibleTradeAttrKeys(tradeAttrs, editMode ? editedAttrs : null),
    [tradeAttrs, editMode, editedAttrs]
  );

  return (
    <div className="card mb-3" style={{ border: '1px solid #d0e4f4' }}>
      <div className="card-body p-3">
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
            onClick={state === 'uploading' || state === 'success' ? handleRetry : onDismiss}
          />
        </div>

        {state === 'idle' && (
          <>
            <p className="text-muted small mb-2">
              Upload a sales contract, spec sheet, photo or scan to auto-fill product details.
            </p>
            <div
              className="border rounded p-3 text-center mb-2"
              style={{
                borderColor: '#93c5fd',
                cursor: 'pointer',
                background: '#f0f7ff',
                borderStyle: 'dashed',
              }}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
            >
              <div style={{ fontSize: '1.4rem', color: '#183B59', marginBottom: '4px' }}>↑</div>
              <span className="small fw-medium" style={{ color: '#183B59' }}>
                Upload Document
              </span>
              <p className="text-muted mb-0" style={{ fontSize: '0.72rem' }}>
                PDF, DOCX, PNG or JPEG · Max 10 MB
              </p>
            </div>
            <ul className="list-unstyled mb-0" style={{ fontSize: '0.78rem', color: '#555' }}>
              <li>✓ Extract quality specs</li>
              <li>✓ Extract packing details</li>
              <li>✓ Extract certifications &amp; notes</li>
            </ul>
          </>
        )}

        {state === 'uploading' && (
          <div className="text-center py-2">
            <div
              className="spinner-border mb-2"
              role="status"
              style={{ width: '2rem', height: '2rem', color: '#0088FF' }}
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

        {state === 'success' && extracted?.data && (
          <>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-semibold">Extracted Details</span>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {filename}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-link p-0 text-muted"
                  style={{ fontSize: '0.72rem' }}
                  onClick={handleReplace}
                  title="Upload a different file"
                >
                  Replace
                </button>
                {extracted.sourceType && (
                  <span
                    className="badge"
                    style={{
                      fontSize: '0.7rem',
                      background: '#e7f1ff',
                      color: '#183B59',
                    }}
                  >
                    {SOURCE_TYPE_LABEL[extracted.sourceType] ?? extracted.sourceType}
                    {typeof extracted.pagesAnalyzed === 'number' && extracted.pagesAnalyzed > 0
                      ? ` · ${extracted.pagesAnalyzed} page${extracted.pagesAnalyzed === 1 ? '' : 's'}`
                      : ''}
                  </span>
                )}
                {/* "Ready" only applies when the document passed analysis. */}
                {!isFlagged && (
                  <span className="badge text-bg-success" style={{ fontSize: '0.7rem' }}>
                    Ready
                  </span>
                )}
              </div>
            </div>

            {conflicts.length > 0 && <ConflictBanner conflicts={conflicts} />}
            {meta?.mathCheckFailed && <MathCheckBanner meta={meta} />}

            {tierSummary && (
              <div className="d-flex gap-2 mb-2 flex-wrap" style={{ fontSize: '0.7rem' }}>
                <TierChip tier="auto_fill" count={tierSummary.autoFill} />
                <TierChip tier="needs_review" count={tierSummary.needsReview} />
                <TierChip tier="manual_required" count={tierSummary.manualRequired} />
              </div>
            )}

            <hr className="my-2" />

            <ExtractedScalarRow label="Product" field={extracted.data.productName} />
            <ExtractedScalarRow label="Quote price" field={extracted.data.productQuotePrice} />
            <ExtractedScalarRow label="Total amount" field={extracted.data.totalAmount} />
            <ExtractedScalarRow
              label="Preparation time"
              field={extracted.data.estimatedPreparationTime}
            />

            <div className="mt-2">
              <ExtractedDetailsTable
                attributes={tradeAttrs}
                keywords={keywords}
                editable={editMode}
                values={editedAttrs}
                onChange={(key, value) =>
                  setEditedAttrs((prev) => ({ ...prev, [key]: value }))
                }
              />
            </div>

            <div className="d-grid gap-2 mt-3">
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  background: '#0088FF',
                  color: '#fff',
                  fontWeight: 500,
                  opacity: isFlagged ? 0.5 : 1,
                  cursor: isFlagged ? 'not-allowed' : 'pointer',
                }}
                onClick={handleApply}
                disabled={isFlagged}
                title={
                  isFlagged
                    ? 'This document was flagged during analysis, so there is nothing safe to apply.'
                    : undefined
                }
              >
                Apply to Quote
              </button>
              {/* Nothing here is applicable on a flagged document, so editing
                  the extracted values would be busy work. */}
              {!isFlagged && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setEditMode((prev) => !prev)}
                >
                  {editMode ? 'Done Editing' : 'Edit'}
                </button>
              )}
            </div>
          </>
        )}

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

        {state === 'applied' && (
          <div>
            <div className="alert alert-success py-2 mb-2 small">
              ✓ Smart Fill applied successfully
            </div>
            {appliedAttrLabels.length > 0 && (
              <div className="d-flex flex-wrap gap-1 mb-2">
                {appliedAttrLabels.map((key) => (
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
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.png,.jpg,.jpeg"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
};

interface TierChipProps {
  tier: keyof typeof TIER_BADGE;
  count: number;
}

const TierChip = ({ tier, count }: TierChipProps) => {
  if (!count || count <= 0) return null;
  const meta = TIER_BADGE[tier];
  return (
    <span
      className="badge"
      style={{ background: meta.bg, color: meta.fg, fontWeight: 500 }}
    >
      {count} {meta.label}
    </span>
  );
};

interface ExtractedScalarRowProps {
  label: string;
  field: SmartFillStringField | SmartFillNumericField | null | undefined;
}

const ExtractedScalarRow = ({ label, field }: ExtractedScalarRowProps) => {
  if (!field || field.value === null || field.value === undefined || field.value === '') {
    return null;
  }
  const tier = field.tier ?? 'manual_required';
  const tierMeta = TIER_BADGE[tier] ?? TIER_BADGE.manual_required;
  const unit = 'unit' in field ? (field as SmartFillNumericField).unit : null;
  return (
    <div
      className="d-flex align-items-center justify-content-between py-1"
      style={{ fontSize: '0.78rem' }}
    >
      <span className="text-muted" style={{ minWidth: '38%' }}>
        {label}
      </span>
      <span
        className="fw-medium"
        title={field.rawText ?? undefined}
        style={{ textAlign: 'right', flex: 1 }}
      >
        {String(field.value)}
        {unit ? ` ${unit}` : ''}
      </span>
      <span
        className="badge ms-2"
        style={{
          background: tierMeta.bg,
          color: tierMeta.fg,
          fontSize: '0.65rem',
          fontWeight: 500,
        }}
      >
        {tierMeta.label}
      </span>
    </div>
  );
};

const ConflictBanner = ({ conflicts }: { conflicts: SmartFillConflict[] }) => (
  <div className="alert alert-danger py-2 px-2 mb-2 small">
    <div className="fw-semibold mb-1">
      ⚠ Conflicting values detected in this document
    </div>
    <ul className="mb-0 ps-3" style={{ fontSize: '0.72rem' }}>
      {conflicts.map((c, i) => (
        <li key={`${c.field}-${i}`}>
          <span className="fw-medium">{c.field}: </span>
          {c.values
            .map((v) => formatConflictValue(v))
            .filter(Boolean)
            .join(' vs ')}
        </li>
      ))}
    </ul>
    <div className="mt-1" style={{ fontSize: '0.7rem' }}>
      All extracted fields have been marked for review. Please verify before saving.
    </div>
  </div>
);

const MathCheckBanner = ({
  meta,
}: {
  meta: NonNullable<SmartFillDataPayload['meta']>;
}) => {
  const d = meta.mathCheckDetails;
  return (
    <div className="alert alert-warning py-2 px-2 mb-2 small">
      <div className="fw-semibold mb-1">⚠ Math check failed</div>
      {d ? (
        <div style={{ fontSize: '0.72rem' }}>
          Quote price × quantity ({d.quantityUsed ?? '?'}) = {d.computed ?? '?'} but
          the document reports a total of {d.reported ?? '?'} (difference{' '}
          {d.deltaPct !== null && d.deltaPct !== undefined
            ? `${(d.deltaPct * 100).toFixed(1)}%`
            : 'unknown'}
          ). Please reconcile before saving.
        </div>
      ) : (
        <div style={{ fontSize: '0.72rem' }}>
          Quote price × quantity does not match the reported total. Please
          reconcile before saving.
        </div>
      )}
    </div>
  );
};

function flattenTradeAttrValues(attrs: SmartFillTradeAttributeMap): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (v && typeof v === 'object' && 'value' in v) {
      out[k] = v.value === null || v.value === undefined ? '' : String(v.value);
    } else if (typeof v === 'string') {
      out[k] = v;
    } else if (v !== null && v !== undefined) {
      out[k] = String(v);
    }
  }
  return out;
}

function mergeEditedAttrs(
  data: SmartFillDataPayload,
  edits: Record<string, string>
): SmartFillDataPayload {
  const next: SmartFillTradeAttributeMap = {};
  for (const [k, v] of Object.entries(data.tradeAttributes ?? {})) {
    if (v && typeof v === 'object' && 'value' in v) {
      next[k] = { ...v, value: edits[k] ?? v.value };
    } else {
      next[k] = { value: edits[k] ?? (v as string | null) };
    }
  }
  for (const [k, val] of Object.entries(edits)) {
    if (!(k in next) && val) {
      next[k] = { value: val };
    }
  }
  return { ...data, tradeAttributes: next };
}

function visibleTradeAttrKeys(
  attrs: SmartFillTradeAttributeMap,
  edits: Record<string, string> | null
): string[] {
  const source = edits ?? flattenTradeAttrValues(attrs);
  return Object.entries(source)
    .filter(([, v]) => v && String(v).trim() !== '')
    .map(([k]) => k);
}

function formatConflictValue(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'object' && 'value' in (v as Record<string, unknown>)) {
    const inner = (v as { value: unknown }).value;
    if (inner === null || inner === undefined) return '';
    return String(inner);
  }
  try {
    return JSON.stringify(v);
  } catch {
    return '';
  }
}

export default SmartFillCard;
