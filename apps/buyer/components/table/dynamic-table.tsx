'use client';

import { ReactNode, useEffect, useMemo, useState } from 'react';
import styles from './dynamic-table.module.css';

export type DynamicTableAlignment = 'start' | 'center' | 'end';

export interface DynamicTableColumn<T> {
  key: keyof T | string;
  header: ReactNode;
  render?: (row: T, rowIndex: number) => ReactNode;
  /**
   * Apply custom classes to the `<th>` element.
   */
  headerClassName?: string;
  /**
   * Apply custom classes to the `<td>` element.
   */
  cellClassName?: string;
  /**
   * Control text alignment for the cell.
   */
  align?: DynamicTableAlignment;
  /**
   * Optional label displayed on mobile cards. Defaults to the `header`.
   */
  mobileLabel?: ReactNode;
  /**
   * Hide this column in the mobile card view.
   */
  hideOnMobile?: boolean;
}

export interface DynamicTableProps<T> {
  columns: DynamicTableColumn<T>[];
  data?: T[];
  /**
   * Optional table wrapper class. Pass additional classes to adjust spacing.
   */
  wrapperClassName?: string;
  /**
   * Optional table element class. Use to add utility classes if needed.
   */
  tableClassName?: string;
  /**
   * Provide a custom row key extractor. Falls back to array index.
   */
  rowKey?: (row: T, index: number) => React.Key;
  /**
   * Optional node rendered when there are no rows.
   * Should include the wrapping `<tr>` and `<td>` elements.
   */
  emptyState?: ReactNode;
  /**
   * Optional node rendered when there are no rows in mobile card mode.
   */
  mobileEmptyState?: ReactNode;
  /**
   * Enable the responsive card layout below the given breakpoint (default: 600px).
   */
  enableMobileCards?: boolean;
  /**
   * Custom breakpoint for the mobile card layout.
   */
  mobileBreakpoint?: number;
  /**
   * Provide a custom renderer for each mobile card. Defaults to an auto-generated card.
   */
  renderMobileCard?: (
    row: T,
    rowIndex: number,
    helpers: { renderCell: (column: DynamicTableColumn<T>) => ReactNode }
  ) => ReactNode;
  /**
   * Optional click handler applied to both table rows and mobile cards.
   */
  onRowClick?: (row: T, rowIndex: number) => void;
  /**
   * Enable row click handling on the desktop table view.
   * Mobile cards always trigger `onRowClick` when defined.
   */
  enableRowClickOnTable?: boolean;
}

const alignmentClassName = (align?: DynamicTableAlignment) => {
  switch (align) {
    case 'center':
      return 'text-center';
    case 'end':
      return 'text-end';
    default:
      return '';
  }
};

export function DynamicTable<T>({
  columns,
  data = [],
  wrapperClassName,
  tableClassName,
  rowKey,
  emptyState,
  mobileEmptyState,
  enableMobileCards = true,
  mobileBreakpoint = 600,
  renderMobileCard,
  onRowClick,
  enableRowClickOnTable = false,
}: DynamicTableProps<T>) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!enableMobileCards) {
      return;
    }

    const mediaQuery = window.matchMedia(`(max-width: ${mobileBreakpoint}px)`);
    const updateMatch = (event: MediaQueryList | MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    updateMatch(mediaQuery);

    const listener = (event: MediaQueryListEvent) => updateMatch(event);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', listener);
    } else {
      mediaQuery.addListener(listener);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', listener);
      } else {
        mediaQuery.removeListener(listener);
      }
    };
  }, [enableMobileCards, mobileBreakpoint]);

  const visibleMobileColumns = useMemo(
    () => columns.filter((column) => !column.hideOnMobile),
    [columns]
  );

  const renderTableCell = (row: T, column: DynamicTableColumn<T>, rowIndex: number) => {
    if (column.render) {
      return column.render(row, rowIndex);
    }

    const value = (row as Record<string, unknown>)[String(column.key)] as ReactNode;
    return value ?? '';
  };

  const defaultEmptyState = (
    <tr className={styles.emptyRow}>
      <td colSpan={columns.length || 1} className={styles.emptyCell}>
        No records found
      </td>
    </tr>
  );

  const defaultMobileEmptyState = (
    <div className={styles.emptyWrapper}>
      <h3 className={styles.emptyTitle}>No records found</h3>
      <p className={styles.emptyDescription}>Try adjusting your filters.</p>
    </div>
  );

  const renderDefaultMobileCard = (row: T, rowIndex: number) => (
    <article
      key={rowKey ? String(rowKey(row, rowIndex)) : rowIndex}
      className={styles.card}
      onClick={() => onRowClick?.(row, rowIndex)}
      role={onRowClick ? 'button' : undefined}
      tabIndex={onRowClick ? 0 : undefined}
    >
      <dl className={styles.definitionList}>
        {visibleMobileColumns.map((column) => {
          const label = column.mobileLabel ?? column.header;
          return (
            <div className={styles.definitionRow} key={String(column.key)}>
              <dt>{label}</dt>
              <dd>{renderTableCell(row, column, rowIndex)}</dd>
            </div>
          );
        })}
      </dl>
    </article>
  );

  const wrapperClasses = [styles.wrapper, wrapperClassName]
    .filter(Boolean)
    .join(' ');
  const tableClasses = [styles.table, tableClassName]
    .filter(Boolean)
    .join(' ');

  const shouldRenderCards = enableMobileCards && isMobile;
  const dataLength = data.length;
  const tableRowClickEnabled = onRowClick && enableRowClickOnTable;

  return (
    <div className={wrapperClasses}>
      {shouldRenderCards ? (
        dataLength > 0 ? (
          <div className={styles.cardList}>
            {data.map((row, rowIndex) => {
              const key = rowKey ? rowKey(row, rowIndex) : rowIndex;
              if (renderMobileCard) {
                return (
                  <div className={styles.cardWrapper} key={String(key)}>
                    {renderMobileCard(row, rowIndex, {
                      renderCell: (column: DynamicTableColumn<T>) =>
                        renderTableCell(row, column, rowIndex),
                    })}
                  </div>
                );
              }
              return renderDefaultMobileCard(row, rowIndex);
            })}
          </div>
        ) : (
          mobileEmptyState ?? defaultMobileEmptyState
        )
      ) : (
        <div className={styles.scrollArea}>
          <table className={tableClasses}>
            <thead>
              <tr className={styles.headRow}>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className={[
                      styles.headerCell,
                      column.headerClassName ?? '',
                      alignmentClassName(column.align),
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    scope="col"
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataLength > 0
                ? data.map((row, rowIndex) => (
                    <tr
                      key={rowKey ? rowKey(row, rowIndex) : rowIndex}
                      className={styles.row}
                      onClick={tableRowClickEnabled ? () => onRowClick(row, rowIndex) : undefined}
                    >
                      {columns.map((column) => (
                        <td
                          key={String(column.key)}
                          className={[
                            styles.cell,
                            column.cellClassName ?? '',
                            alignmentClassName(column.align),
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          {renderTableCell(row, column, rowIndex)}
                        </td>
                      ))}
                    </tr>
                  ))
                : emptyState ?? defaultEmptyState}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DynamicTable;

