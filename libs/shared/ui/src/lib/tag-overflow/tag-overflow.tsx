'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import styles from './tag-overflow.module.css';

export type TagOverflowProps = {
  items: string[];
  visibleCount?: number;
  className?: string;
};

export const TagOverflow = ({ items, visibleCount = 2, className }: TagOverflowProps) => {
  const [open, setOpen] = useState(false);
  const visible = items.slice(0, visibleCount);
  const remaining = items.length - visible.length;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('[data-tag-overflow-root]')) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className={clsx(styles.row, className)}>
      {visible.map((tag) => (
        <span key={tag} className={styles.tag}>
          {tag}
        </span>
      ))}
      {remaining > 0 && (
        <div className={styles.moreWrap} data-tag-overflow-root>
          <button
            type="button"
            className={styles.moreButton}
            onClick={() => setOpen((prev) => !prev)}
          >
            +{remaining} more
          </button>
          {open && (
            <div className={styles.morePopup} data-tag-overflow-root>
              {items.slice(visibleCount).map((tag) => (
                <span key={`more-${tag}`} className={styles.moreItem}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
