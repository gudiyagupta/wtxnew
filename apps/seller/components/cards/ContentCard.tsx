import clsx from 'clsx';
import type { ReactNode } from 'react';

import styles from './ContentCard.module.css';

interface ContentCardProps {
  title: ReactNode;
  children: ReactNode;
  className?: string;
  headerActions?: ReactNode;
}

const ContentCard = ({
  title,
  children,
  className,
  headerActions,
}: ContentCardProps) => {
  return (
    <div className={clsx(styles.card, className)}>
      <div className={styles.header}>
        <h5 className={styles.title}>{title}</h5>
        {headerActions && (
          <div className={styles.headerActions}>{headerActions}</div>
        )}
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
};

export default ContentCard;


