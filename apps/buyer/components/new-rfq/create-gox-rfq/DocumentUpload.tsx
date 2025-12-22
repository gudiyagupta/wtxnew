'use client'

import React, { useRef } from 'react'

interface Document {
  id?: string | null
  name: string | null
  file?: File
  url?: string | null
  type?: string | null
}

interface DocumentUploadProps {
  files: Document[]
  onChange?: (files: FileList | null) => void
  onFileUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemove: (index: number) => void
  maxFiles?: number
  label?: string
  error?: string
  disabled?: boolean
  styles?: any
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({
  files,
  onChange,
  onFileUpload,
  onRemove,
  styles,
  maxFiles = 3,
  label,
  error,
  disabled = false
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onFileUpload) {
      // Use custom upload handler (for S3 upload)
      onFileUpload(e)
    } else if (onChange) {
      // Use default handler (for FileList)
      const selectedFiles = e.target.files
      if (selectedFiles) {
        if (files.length + selectedFiles.length > maxFiles) {
          alert(`You can upload maximum ${maxFiles} documents`)
          return
        }
        onChange(selectedFiles)
      }
    }
  }

  const handleButtonClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className='rfq-form-field mt-4'>
      {label && <label className='rfq-field-label'>{label}</label>}
      {error && (
        <div className='rfq-error-message'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
        <div className={styles.attachmentUploadRow}>
                                <input
                               ref={fileInputRef}
                                  type='file'
                                  multiple={!onFileUpload}
                                  onChange={handleFileChange}
                                  className={styles.uploadInput}
                                
                                  accept='.pdf,.doc,.docx,.jpg,.jpeg,.png,.mp4'
                                  disabled={disabled}
                                />
                                <button
                                   type='button'
                                 
                                   onClick={handleButtonClick}
                                   disabled={files.length >= maxFiles || disabled}
                                 
                                  className={styles.addDocButton}
                                
                                >
                                  <i className="bi bi-cloud-upload me-2"></i>
                                  Add Document
                                </button>
                                <span className={styles.docHint}>
                                  You can upload up to 6 files (Images, PDF, or DOC). Maximum size: 10MB each.
                                </span>
                              </div>
     
      {files.length > 0 && (
        <div className='rfq-docs-list'>
          {files.map((file, index) => (
            <div key={index} className='rfq-doc-item'>
              <div className='d-flex align-items-center'>
                <i className='bi bi-file-earmark me-2'></i>
                <span className='rfq-doc-name'>{file.name || 'Untitled'}</span>
              </div>
              <button
                type='button'
                className='rfq-doc-remove'
                onClick={() => onRemove(index)}
                aria-label='Remove document'
              >
                <i className='bi bi-trash'></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DocumentUpload

