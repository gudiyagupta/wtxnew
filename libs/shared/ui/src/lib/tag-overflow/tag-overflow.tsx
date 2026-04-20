'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import styles from './tag-overflow.module.css';

export type TagOverflowProps = {
  items: string[];
  visibleCount?: number;
  className?: string;
};

export const TagOverflow = ({ items, visibleCount = 2, className }: TagOverflowProps) => {
  const [open, setOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState<CSSProperties>({});
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const visible = items.slice(0, visibleCount);
  const remaining = items.length - visible.length;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (rootRef.current?.contains(target) || popupRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !buttonRef.current || !popupRef.current) return;

    const updatePopupPosition = () => {
      if (!buttonRef.current || !popupRef.current) return;

      const buttonRect = buttonRef.current.getBoundingClientRect();
      const popupRect = popupRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const horizontalPadding = 12;
      const verticalGap = 8;

      let left = buttonRect.left;
      if (left + popupRect.width > viewportWidth - horizontalPadding) {
        left = viewportWidth - popupRect.width - horizontalPadding;
      }
      left = Math.max(horizontalPadding, left);

      let top = buttonRect.bottom + verticalGap;
      if (top + popupRect.height > viewportHeight - horizontalPadding) {
        top = buttonRect.top - popupRect.height - verticalGap;
      }
      top = Math.max(horizontalPadding, top);

      setPopupStyle({
        position: 'fixed',
        top,
        left,
      });
    };

    updatePopupPosition();
    window.addEventListener('resize', updatePopupPosition);
    window.addEventListener('scroll', updatePopupPosition, true);

    return () => {
      window.removeEventListener('resize', updatePopupPosition);
      window.removeEventListener('scroll', updatePopupPosition, true);
    };
  }, [open, items, visibleCount]);

  return (
    <div ref={rootRef} className={clsx(styles.row, className)}>
      {visible.map((tag) => (
        <span key={tag} className={styles.tag}>
          {tag}
        </span>
      ))}
      {remaining > 0 && (
        <div className={styles.moreWrap} data-tag-overflow-root>
          <button
            ref={buttonRef}
            type="button"
            className={styles.moreButton}
            onClick={() => setOpen((prev) => !prev)}
          >
            +{remaining} more
          </button>
          {open &&
            createPortal(
              <div
                ref={popupRef}
                className={styles.morePopup}
                style={popupStyle}
                data-tag-overflow-root
              >
                {items.slice(visibleCount).map((tag, index) => (
                  <span key={`more-${tag}-${index}`} className={styles.moreItem}>
                    {tag}
                  </span>
                ))}
              </div>,
              document.body
            )}
        </div>
      )}
    </div>
  );
};
