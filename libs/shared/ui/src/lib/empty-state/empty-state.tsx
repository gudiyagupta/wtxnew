import Image from 'next/image';
import type { ReactNode } from 'react';

import emptyImage from './empty.webp';
import styles from './empty-state.module.css';

export interface EmptyStateProps {
  message: ReactNode;
  description?: ReactNode;
  cta?: ReactNode;
  className?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  /** Expand to fill and center within the parent content area */
  fill?: boolean;
}

export const EmptyState = ({
  message,
  description,
  cta,
  className,
  imageAlt = 'No data',
  imageWidth = 240,
  imageHeight = 240,
  fill = false,
}: EmptyStateProps) => {
  const rootClassName = [styles.root, fill && styles.fill, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClassName} role="status">
      <Image
        src={emptyImage}
        alt={imageAlt}
        width={imageWidth}
        height={imageHeight}
        className={styles.image}
      />
      <p className={styles.message}>{message}</p>
      {description ? (
        <p className={styles.description}>{description}</p>
      ) : null}
      {cta ? <div className={styles.cta}>{cta}</div> : null}
    </div>
  );
};

export default EmptyState;
