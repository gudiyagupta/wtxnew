'use client';
import React from 'react';

interface ExtractedDetailsTableProps {
  attributes: Record<string, string>;
  keywords?: string[];
  editable?: boolean;
  onChange?: (key: string, value: string) => void;
}

const ExtractedDetailsTable = ({
  attributes,
  keywords = [],
  editable = false,
  onChange,
}: ExtractedDetailsTableProps) => {
  const entries = Object.entries(attributes).filter(([, v]) => v && String(v).trim());

  if (entries.length === 0 && keywords.length === 0) {
    return (
      <p className="text-muted small mb-0">No trade attributes extracted.</p>
    );
  }

  return (
    <div>
      {entries.length > 0 && (
        <table className="table table-sm mb-2">
          <tbody>
            {entries.map(([key, value]) => (
              <tr key={key}>
                <td
                  className="text-muted small"
                  style={{ width: '40%', whiteSpace: 'nowrap' }}
                >
                  {key}
                </td>
                <td className="small fw-medium">
                  {editable ? (
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      defaultValue={String(value)}
                      onChange={(e) => onChange?.(key, e.target.value)}
                    />
                  ) : (
                    <span>{String(value)}</span>
                  )}
                </td>
              </tr>
            ))}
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

export default ExtractedDetailsTable;
