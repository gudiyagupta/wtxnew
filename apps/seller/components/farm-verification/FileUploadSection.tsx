'use client';

import React, { useRef, useState } from 'react';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import Image from 'next/image';
import clsx from 'clsx';
import type { UploadedFile, FileUploadConfig } from './types';
import styles from './FileUploadSection.module.css';
import { FaVideo } from 'react-icons/fa6';
import { FaFileAlt } from 'react-icons/fa';

interface FileUploadSectionProps {
  config: FileUploadConfig;
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  className?: string;
}

export const FileUploadSection: React.FC<FileUploadSectionProps> = ({
  config,
  files,
  onFilesChange,
  className,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const fileList = Array.from(selectedFiles);
    const toastId = toast.loading('Uploading...');

    try {
      setIsUploading(true);

      // Validate file count
      if (config.maxFiles && files.length + fileList.length > config.maxFiles) {
        toast.error(`Maximum ${config.maxFiles} file(s) allowed`);
        return;
      }

      // Validate file sizes and types
      const invalidFiles: string[] = [];
      fileList.forEach((file) => {
        if (file.size === 0) {
          invalidFiles.push(`${file.name} is empty`);
        }
        if (file.size > config.maxSizeMB * 1024 * 1024) {
          invalidFiles.push(`${file.name} exceeds ${config.maxSizeMB}MB`);
        }
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        if (!config.accept.split(',').some((accept) => accept.trim().includes(fileExtension))) {
          invalidFiles.push(`${file.name} is not an accepted file type`);
        }
      });

      if (invalidFiles.length > 0) {
        toast.error(invalidFiles.join(', '));
        return;
      }

      // Upload files
      const uploadPromises = fileList.map(async (file) => {
        const ext = file.name.split('.').pop() || '';
        const key = `WTX-FARM-VERIFICATION-${Math.random()
          .toString(36)
          .substring(2, 15)}${ext ? `.${ext}` : ''}`;

        const uploaded = await Storage.put(key, file, {
          contentType: file.type,
        });

        const urlWithParams = await Storage.get(uploaded.key, {
          level: 'public',
        });

        const url =
          typeof urlWithParams === 'string' ? urlWithParams.split('?')[0] : '';

        return {
          id: uploaded.key,
          name: file.name,
          type: file.type.split('/')[0],
          url,
        } as UploadedFile;
      });

      const uploadedFiles = await Promise.all(uploadPromises);
      
      // For single file uploads, replace existing file; for multiple, append
      const newFiles = config.multiple 
        ? [...files, ...uploadedFiles] 
        : uploadedFiles.slice(0, 1); // Only take first file for single upload

      onFilesChange(newFiles);
      toast.success('Files uploaded successfully', { id: toastId });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error?.message || 'Failed to upload files', { id: toastId });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveFile = (fileId: string) => {
    const updatedFiles = files.filter((file) => file.id !== fileId);
    onFilesChange(updatedFiles);
  };

  const canUploadMore = config.maxFiles ? files.length < config.maxFiles : true;

  return (
    <div className={clsx(styles.uploadSection, className)}>
      <div className={styles.uploadHeader}>
        <label className={styles.uploadLabel}>
          {config.label}
          {config.required && <span className={styles.required}>*</span>}
        </label>
        <p className={styles.uploadDescription}>{config.description}</p>
      </div>

      <div className={styles.uploadArea}>
        <input
          ref={fileInputRef}
          type="file"
          accept={config.accept}
          multiple={config.multiple}
          onChange={handleFileChange}
          disabled={isUploading || !canUploadMore}
          className={styles.fileInput}
        />

        {files.length === 0 ? (
          <button
            type="button"
            onClick={handleFileSelect}
            disabled={isUploading || !canUploadMore}
            className={styles.uploadButton}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 4V20M4 12H20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Upload</span>
          </button>
        ) : (
          <div className={styles.uploadedFiles}>
            {files.map((file) => (
              <div key={file.id} className={styles.fileItem}>
                {file.type === 'image' ? (
                  <div className={styles.imagePreview}>
                    <Image
                      src={file.url}
                      alt={file.name}
                      width={80}
                      height={80}
                      className={styles.previewImage}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(file.id)}
                      className={styles.removeButton}
                      aria-label="Remove file"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className={styles.filePreview}>
                    <div className={styles.fileIcon}>
                      {file.type === 'video' ? <FaVideo /> : <FaFileAlt />}
                    </div>
                    <span className={styles.fileName} title={file.name}>
                      {file.name.length > 20
                        ? `${file.name.substring(0, 20)}...`
                        : file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(file.id)}
                      className={styles.removeButton}
                      aria-label="Remove file"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            ))}

            {canUploadMore && (
              <button
                type="button"
                onClick={handleFileSelect}
                disabled={isUploading}
                className={styles.addMoreButton}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 4V20M4 12H20"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      {isUploading && (
        <div className={styles.uploadingIndicator}>
          <span>Uploading...</span>
        </div>
      )}
    </div>
  );
};

