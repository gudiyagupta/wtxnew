'use client';

import { useMemo, useState } from 'react';
import Popup from 'reactjs-popup';
import styles from './download-documents-popover.module.css';
import docDownloadIcon from '../../assets/doc_download.svg';

export type DownloadDocumentItem = {
  id: string;
  title: string;
  subtitle?: string;
  onClick?: () => void;
};

export type DownloadDocumentSection = {
  title: string;
  items: DownloadDocumentItem[];
};

export type DownloadDocumentsPopoverProps = {
  open: boolean;
  setIsOpen: (open: boolean) => void;
  sections: DownloadDocumentSection[];
  trigger: JSX.Element;
  searchPlaceholder?: string;
  emptyText?: string;
};

export const DownloadDocumentsPopover = ({
  open,
  setIsOpen,
  sections,
  trigger,
  searchPlaceholder = 'Search by name or ID Number',
  emptyText = 'No documents found',
}: DownloadDocumentsPopoverProps) => {
  const [search, setSearch] = useState('');

  const filteredSections = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return sections;
    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => {
          const haystack = `${item.title} ${item.subtitle ?? ''}`.toLowerCase();
          return haystack.includes(term);
        }),
      }))
      .filter((section) => section.items.length > 0);
  }, [search, sections]);

  const hasResults = filteredSections.some((section) => section.items.length > 0);

  const triggerWithClick = {
    ...trigger,
    props: {
      ...trigger.props,
      onClick: (event: React.MouseEvent) => {
        trigger.props?.onClick?.(event);
        setIsOpen(true);
      },
    },
  };

  return (
    <Popup
      open={open}
      trigger={triggerWithClick as JSX.Element}
      onClose={() => setIsOpen(false)}
      closeOnDocumentClick
      arrow={false}
      position="bottom right"
      offsetX={200}
      contentStyle={{ padding: '0', background: 'transparent', border: 'none', width: '380px', marginTop: '10px' }}
      className={styles.popoverRoot}
    >
      <div className={styles.popoverBody}>
        <div className={styles.searchWrapper}>
          <input
            type="search"
            className={styles.searchInput}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className={styles.sectionsScroll}>
          {hasResults ? (
            filteredSections.map((section) => (
              <div key={section.title} className={styles.section}>
                <div className={styles.sectionTitle}>{section.title}</div>
              {section.items.map((item, index) => (
                <div
                  key={item.id}
                  className={`${styles.item} ${index === 0 ? styles.itemFirst : ''}`}
                >
                    <div className={styles.itemText}>
                      <div className={styles.itemTitle}>{item.title}</div>
                      {item.subtitle && <div className={styles.itemSubtitle}>{item.subtitle}</div>}
                    </div>
                    <button
                      type="button"
                      className={styles.itemButton}
                      onClick={item.onClick}
                      aria-label={`Download ${item.title}`}
                    >
                      <img
                        src={(docDownloadIcon as any)?.src ?? (docDownloadIcon as any)}
                        alt=""
                        className={styles.itemIcon}
                      />
                    </button>
                  </div>
                ))}
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>{emptyText}</div>
          )}
        </div>
      </div>
    </Popup>
  );
};

export default DownloadDocumentsPopover;
