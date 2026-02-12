'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ContentCard } from '../content-card';
import DynamicTextarea from '../dynamic-form-fields/DynamicTextarea';
import uploadIcon from '../../assets/upload.png';

export interface DocumentItem {
  id: string;
  file?: File;
  name?: string;
  url?: string;
  type?: string;
}

export interface AdditionalNotesCardProps {
  title?: string;
  showNotes?: boolean;
  notes?: string;
  onNotesChange?: (value: string) => void;
  documents?: DocumentItem[];
  onAddDocument?: () => void;
  onRemoveDocument?: (id: string) => void;
  onDocumentsChange?: (documents: DocumentItem[]) => void;
  maxDocuments?: number;
  uploadDisabled?: boolean;
  notesError?: string;
  notesTouched?: boolean;
  className?: string;
  notesPlaceholder?: string;
  uploadHint?: string;
  removeIcon?: React.ReactNode;
}

export const AdditionalNotesCard: React.FC<AdditionalNotesCardProps> = ({
  title = 'Additional Notes',
  showNotes = true,
  notes = '',
  onNotesChange,
  documents = [],
  onAddDocument,
  onRemoveDocument,
  onDocumentsChange,
  maxDocuments = 5,
  uploadDisabled = false,
  notesError,
  notesTouched,
  className = '',
  notesPlaceholder = 'Add any additional details or comments here',
  uploadHint = 'You can upload up to 5 files (Images, PDF, or DOC). Maximum size: 10MB each.',
  removeIcon,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = (id: string) => {
    if (!onDocumentsChange) return;
    setDraggedId(id);
  };

  const handleDrop = (targetId: string) => {
    if (!onDocumentsChange || !draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    const current = [...documents];
    const fromIndex = current.findIndex((doc) => doc.id === draggedId);
    const toIndex = current.findIndex((doc) => doc.id === targetId);
    if (fromIndex === -1 || toIndex === -1) {
      setDraggedId(null);
      return;
    }

    const [moved] = current.splice(fromIndex, 1);
    current.splice(toIndex, 0, moved);
    onDocumentsChange(current);
    setDraggedId(null);
  };

  const getDocType = (doc: DocumentItem) => {
    if (doc?.type) return doc.type;
    if (doc?.file?.type) return doc.file.type;
    const ext = doc?.url?.split('.')?.pop()?.toLowerCase();
    if (!ext) return '';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image';
    if (['mp4', 'mov', 'webm'].includes(ext)) return 'video';
    if (['pdf'].includes(ext)) return 'pdf';
    return '';
  };

  return (
    <ContentCard title={title} className={className}>
      {showNotes && (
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
      )}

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
            disabled={uploadDisabled || documents.length >= maxDocuments}
            style={{
              background: 'transparent',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '8px 16px',
              color: '##404040',
              fontWeight: 400,
              cursor: uploadDisabled || documents.length >= maxDocuments ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              opacity: uploadDisabled || documents.length >= maxDocuments ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              if (!uploadDisabled && documents.length < maxDocuments) {
                e.currentTarget.style.background = '#f9fafb';
                e.currentTarget.style.borderColor = '#d1d5db';
              }
            }}
            onMouseLeave={(e) => {
              if (!uploadDisabled && documents.length < maxDocuments) {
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
            {documents.map((doc) => {
              const docType = getDocType(doc);
              const previewUrl = doc.url;
              const isImage = docType.startsWith('image') || docType === 'image';
              const isVideo = docType.startsWith('video') || docType === 'video';

              return (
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
                  gap: '12px',
                }}
                draggable={!!onDocumentsChange}
                onDragStart={() => handleDragStart(doc.id)}
                onDragOver={(e) => {
                  if (onDocumentsChange) {
                    e.preventDefault();
                  }
                }}
                onDrop={() => handleDrop(doc.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  {previewUrl && isImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="preview"
                      width={48}
                      height={48}
                      style={{ borderRadius: '6px', objectFit: 'cover' }}
                    />
                  )}
                  {previewUrl && isVideo && (
                    <video
                      src={previewUrl}
                      width={72}
                      height={48}
                      preload="metadata"
                      muted
                      style={{ borderRadius: '6px', objectFit: 'cover' }}
                    />
                  )}
                  <span
                    style={{
                      fontSize: '14px',
                      color: '#111827',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={doc.file?.name || doc.name}
                  >
                    {doc.file?.name || doc.name || 'Document'}
                  </span>
                </div>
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
              );
            })}
          </div>
        )}
      </div>
    </ContentCard>
  );
};

