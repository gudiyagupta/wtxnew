'use client';

import { useMemo, useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import { Modal } from './modal';
import styles from './service-modals.module.css';

export interface ShareLinkModalProps {
  open: boolean;
  setIsOpen: (open: boolean) => void;
  shareUrl: string;
  title: string;
  subtitle?: string;
  defaultUrl?: string;
  downloadFileName?: string;
  copyToastMessage?: string;
  contentClassName?: string;
}

const DEFAULT_FALLBACK_URL = 'https://worldtradex.com/services';

const svgToPngUrl = (svg: SVGElement, size: number) => {
  return new Promise<string>((resolve, reject) => {
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(svgUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(svgUrl);
          if (!blob) {
            reject(new Error('PNG blob creation failed'));
            return;
          }
          const pngUrl = URL.createObjectURL(blob);
          resolve(pngUrl);
        }, 'image/png');
      } catch (error) {
        URL.revokeObjectURL(svgUrl);
        reject(error);
      }
    };

    img.onerror = (error) => {
      URL.revokeObjectURL(svgUrl);
      reject(error);
    };

    img.src = svgUrl;
  });
};

export const ShareLinkModal = ({
  open,
  setIsOpen,
  shareUrl,
  title,
  subtitle,
  defaultUrl = DEFAULT_FALLBACK_URL,
  downloadFileName,
  copyToastMessage,
  contentClassName,
}: ShareLinkModalProps) => {
  const [copied, setCopied] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const resolvedUrl = useMemo(() => shareUrl || defaultUrl || '', [shareUrl, defaultUrl]);

  const handleDownloadQr = async () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg || !(svg instanceof SVGElement)) return;
    const svgBounds = svg.getBoundingClientRect();
    const size = Math.max(180, Math.round(svgBounds.width || 180));

    try {
      const pngUrl = await svgToPngUrl(svg, size);
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = downloadFileName || 'qr-code.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(pngUrl);
    } catch (error) {
      console.error('Download QR failed', error);
    }
  };

  const handleCopyLink = async () => {
    if (!resolvedUrl || !navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      toast.success(copyToastMessage || 'Link copied');
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Copy link failed', error);
    }
  };

  return (
    <Modal
      open={open}
      setIsOpen={setIsOpen}
      contentClassName={contentClassName}
      contentStyle={{ width: 'auto', maxWidth: '560px' }}
    >
      <div className={styles.modalBody}>
        <div className={styles.modalHeader}>
          <div>
            <h3 className={styles.modalTitle}>{title}</h3>
            {subtitle && <p className={styles.modalSubtitle}>{subtitle}</p>}
          </div>
          <button type="button" className={styles.modalClose} onClick={() => setIsOpen(false)}>
            ×
          </button>
        </div>
        <div className={styles.qrCard} ref={qrContainerRef}>
          <QRCode value={resolvedUrl || DEFAULT_FALLBACK_URL} size={180} />
        </div>
        <div className={styles.modalActions}>
          <button type="button" className={styles.primaryButton} onClick={handleDownloadQr}>
            <i className="bi bi-download" />
            Download QR Code
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleCopyLink}
          >
            <i className="bi bi-files" />
            {copied ? 'Copied' : 'Copy Link'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ShareLinkModal;
