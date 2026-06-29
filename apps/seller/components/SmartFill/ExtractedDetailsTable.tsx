'use client';
import React from 'react';
import type { SmartFillTradeAttributeMap } from './types';

interface ExtractedDetailsTableProps {
  // Each attribute value is a per-field-confidence object
  // ({value, confidence, tier, rawText, source}) — see ./types.ts.
  attributes: SmartFillTradeAttributeMap;
  keywords?: string[];
  editable?: boolean;
  // Live edited values, keyed the same as `attributes`. When provided, these
  // drive what each row displays (in both edit and view mode) so the table
  // stays in sync with the parent's edit state. `attributes` is still used for
  // row visibility, tier badges and rawText tooltips.
  values?: Record<string, string>;
  onChange?: (key: string, value: string) => void;
}

const TIER_STYLE: Record<string, { bg: string; fg: string; label: string }> = {
  auto_fill: { bg: '#d1e7dd', fg: '#0f5132', label: 'High' },
  needs_review: { bg: '#fff3cd', fg: '#664d03', label: 'Review' },
  manual_required: { bg: '#f8d7da', fg: '#842029', label: 'Manual' },
};

const ExtractedDetailsTable = ({
  attributes,
  keywords = [],
  editable = false,
  values,
  onChange,
}: ExtractedDetailsTableProps) => {
  const entries = Object.entries(attributes).filter(([, field]) => {
    const v = readValue(field);
    return v !== null && v !== undefined && String(v).trim() !== '';
  });

  if (entries.length === 0 && keywords.length === 0) {
    return <p className="text-muted small mb-0">No trade attributes extracted.</p>;
  }

  return (
    <div>
      {entries.length > 0 && (
        <table className="table table-sm mb-2">
          <tbody>
            {entries.map(([key, field]) => {
              const original = readValue(field);
              // Prefer the live edited value when present; fall back to the
              // original only when no edit exists (undefined). A deliberately
              // cleared field ('') must stay cleared.
              const edited = values?.[key];
              const display = edited !== undefined ? edited : original ?? '';
              const tier = readTier(field);
              const tierMeta = TIER_STYLE[tier] ?? null;
              const rawText = readRawText(field);
              return (
                <tr key={key}>
                  <td
                    className="text-muted small"
                    style={{ width: '40%', whiteSpace: 'nowrap' }}
                  >
                    {key}
                    {tierMeta && (
                      <span
                        className="badge ms-1"
                        style={{
                          background: tierMeta.bg,
                          color: tierMeta.fg,
                          fontSize: '0.6rem',
                          fontWeight: 500,
                        }}
                      >
                        {tierMeta.label}
                      </span>
                    )}
                  </td>
                  <td className="small fw-medium" title={rawText ?? undefined}>
                    {editable ? (
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={String(display)}
                        onChange={(e) => onChange?.(key, e.target.value)}
                      />
                    ) : (
                      <span>{String(display)}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {keywords.length > 0 && (
        <div className="d-flex flex-wrap gap-1 mt-1">
          {keywords.map((kw) => (
            <span key={kw} className="badge bg-secondary">
              {kw}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Defensive readers ---------------------------------------------------
// Tolerate legacy plain-string values too in case a stale GraphQL client
// receives the old flat shape during a rolling deploy.

function readValue(field: unknown): string | number | null {
  if (field === null || field === undefined) return null;
  if (typeof field === 'string' || typeof field === 'number') return field;
  if (typeof field === 'object' && 'value' in (field as Record<string, unknown>)) {
    const v = (field as { value: unknown }).value;
    if (v === null || v === undefined) return null;
    if (typeof v === 'string' || typeof v === 'number') return v;
    return String(v);
  }
  return null;
}

function readTier(field: unknown): string {
  if (field && typeof field === 'object' && 'tier' in (field as Record<string, unknown>)) {
    const tier = (field as { tier: unknown }).tier;
    if (typeof tier === 'string') return tier;
  }
  return '';
}

function readRawText(field: unknown): string | null {
  if (field && typeof field === 'object' && 'rawText' in (field as Record<string, unknown>)) {
    const raw = (field as { rawText: unknown }).rawText;
    if (typeof raw === 'string') return raw;
  }
  return null;
}

export default ExtractedDetailsTable;
