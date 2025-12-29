'use client';

import React from 'react';
import Image from 'next/image';
import { ContentCard } from '../content-card';
import DynamicTextarea from '../dynamic-form-fields/DynamicTextarea';
import uploadIcon from '../../assets/upload.png';

export interface DocumentItem {
  id: string;
  file?: File;
  name?: string;
  url?: string;
}

export interface AdditionalNotesCardProps {
  notes?: string;
  onNotesChange?: (value: string) => void;
  documents?: DocumentItem[];
  onAddDocument?: () => void;
  onRemoveDocument?: (id: string) => void;
  maxDocuments?: number;
  notesError?: string;
  notesTouched?: boolean;
  className?: string;
  notesPlaceholder?: string;
  uploadHint?: string;
  removeIcon?: React.ReactNode;
}

export const AdditionalNotesCard: React.FC<AdditionalNotesCardProps> = ({
  notes = '',
  onNotesChange,
  documents = [],
  onAddDocument,
  onRemoveDocument,
  maxDocuments = 5,
  notesError,
  notesTouched,
  className = '',
  notesPlaceholder = 'Add any additional details or comments here',
  uploadHint = 'You can upload up to 5 files (Images, PDF, or DOC). Maximum size: 10MB each.',
  removeIcon,
}) => {
  return (
    <ContentCard title="Additional Notes" className={className}>
      <div className="mb-4">
        <DynamicTextarea
          name="additionalNotes"
          placeholder={notesPlaceholder}
          value={notes}
          onChange={(e) => onNotesChange?.(e.target.value)}
          rows={6}
          fullWidth
          showError={!!notesError && !!notesTouched}
          errorMessage={notesError}
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '12px',
            resize: 'vertical',
            fontFamily: "'DM Sans', sans-serif",
          }}
        />
      </div>

      {/* Supporting Documents Section */}
      <div>
      
<div className='d-flex align-items-center gap-4'>
        {/* Upload area */}
        <div
          style={{
            border: 'none',
            padding: '0',
            background: 'transparent',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={onAddDocument}
            disabled={documents.length >= maxDocuments}
            style={{
              background: 'transparent',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '8px 16px',
              color: '##404040',
              fontWeight: 400,
              cursor: documents.length >= maxDocuments ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              opacity: documents.length >= maxDocuments ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              if (documents.length < maxDocuments) {
                e.currentTarget.style.background = '#f9fafb';
                e.currentTarget.style.borderColor = '#d1d5db';
              }
            }}
            onMouseLeave={(e) => {
              if (documents.length < maxDocuments) {
                e.currentTarget.style.background = '#fff';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }
            }}
          >
            <Image
              src={uploadIcon}
              alt="Upload"
              width={22}
              height={18}
            />
            {/* <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg> */}
            Add Document
          </button>
        </div>

        {/* Upload hint */}
        {uploadHint && (
          <p style={{ marginTop: '8px', fontSize: '14px', color: '#6b7280' }}>
            {uploadHint}
          </p>
        )}
        </div>

        {/* Uploaded documents preview */}
        {documents.length > 0 && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {documents.map((doc) => (
              <div
                key={doc.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  background: '#fff',
                }}
              >
                <span
                  style={{
                    fontSize: '14px',
                    color: '#111827',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {doc.file?.name || doc.name || 'Document'}
                </span>
                {onRemoveDocument && (
                  <button
                    type="button"
                    onClick={() => onRemoveDocument(doc.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      marginLeft: '12px',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {removeIcon || (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="m19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </ContentCard>
  );
};

