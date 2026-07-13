'use client';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { motion, AnimatePresence } from 'framer-motion';
import { SkeletonBone, EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';

// Static imports
import { GET_TRANSACTION_DATA } from 'apps/ppd/graphql/queries';
import PaymentStatus from '../../../components/modal/payment-status';
import transactionData from '../../../data/transactions.json';
import PaginatedItems from 'apps/ppd/components/pagination/pagination';
import {
  pageEnterVariants,
  pageChildVariants,
  tableRowVariants,
  paginationVariants,
} from 'apps/ppd/utils/motionVariants';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_TRANSACTION_HISTORY_FILTER,
  PPD_TRANSACTION_HISTORY_VIEW_DETAIL,
  PPD_TRANSACTION_HISTORY_VIEWLIST,
} from 'apps/ppd/constants/mix_panel_constant';
import './transactions.css';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'INITIATED', label: 'Initiated' },
  { value: 'IN_ESCROW', label: 'In Escrow' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'PAID', label: 'Paid' },
  { value: 'REFUNDED', label: 'Refunded' },
];

type SortField = 'amount' | 'createdAt' | '';
type SortOrder = 'ASC' | 'DESC';

const RFQ = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectValue, setSelectValue] = useState<string>('');
  const [poId, setPoId] = useState<string>('');
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10);

  const { data, loading } = useQuery(GET_TRANSACTION_DATA, {
    variables: selectValue.length
      ? {
          transactionStatus: selectValue,
        }
      : {},
  });

  const totalRecords = data?.getTransactions?.items?.length || 0;
  const [sortConfig, setSortConfig] = useState<{
    field: SortField;
    order: SortOrder;
  }>({ field: '', order: 'ASC' });
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const sortedItems = React.useMemo(() => {
    const items = data?.getTransactions?.items ?? [];
    if (!sortConfig.field) return items;
    return [...items].sort((a, b) => {
      const getValue = (item: any) => {
        if (sortConfig.field === 'amount') {
          const value = item?.amount ?? '';
          return parseFloat(String(value).replace(/[^0-9.-]+/g, '')) || 0;
        }
        return new Date(item?.createdAt ?? '').getTime();
      };
      const aValue = getValue(a);
      const bValue = getValue(b);
      if (aValue === bValue) return 0;
      return sortConfig.order === 'ASC' ? aValue - bValue : bValue - aValue;
    });
  }, [data, sortConfig]);

  const currentItems = sortedItems.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    trackMixpanelEvent(PPD_TRANSACTION_HISTORY_VIEWLIST);
  }, []);

  const handleSort = (field: SortField) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          order: prev.order === 'ASC' ? 'DESC' : 'ASC',
        };
      }
      return {
        field,
        order: 'ASC',
      };
    });
    setItemOffset(0);
  };

  return (
    <motion.section
      className="row payment-list-page"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="col-xl-12 col-12 mb-5">
        <motion.div className="transactions-heading" variants={pageChildVariants}>
          <div className="transactions-heading__title">
            <h3>Transactions</h3>
            <p className="payment-records">
              {loading ? (
                <SkeletonBone width={120} height={14} radius={6} />
              ) : totalRecords ? (
                `${totalRecords} Records Found`
              ) : (
                'No Records Available'
              )}
            </p>
          </div>
          <div className="transactions-heading__actions">
            <select
              className="payment-filter__select"
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setSelectValue(e.target.value);
                trackMixpanelEvent(PPD_TRANSACTION_HISTORY_FILTER, {
                  value: e.target.value,
                });
                setItemOffset(0);
              }}
              value={selectValue}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        <motion.div className="payment-card" variants={pageChildVariants}>
          <div className="payment-table-wrapper">
            <div className="table-responsive">
              <table className="payment-table">
                <thead>
                  <tr>
                    {transactionData?.tableColumn?.map((column) => {
                      const key = column?.key || column?.name;
                      const sortableField: SortField =
                        key === 'amount'
                          ? 'amount'
                          : key === 'createdAt'
                          ? 'createdAt'
                          : '';
                      const isActive = sortConfig.field === sortableField;
                      return (
                        <th key={key}>
                          {sortableField ? (
                            <div className="payment-table__head">
                              <span>{column?.name}</span>
                              <button
                                type="button"
                                className={`payment-sort${
                                  isActive ? ' is-active' : ''
                                }`}
                                onClick={() =>
                                  handleSort(sortableField as SortField)
                                }
                                aria-label={`Sort by ${column?.name}`}
                              >
                                <span
                                  className={`payment-sort__triangle up${
                                    isActive && sortConfig.order === 'ASC'
                                      ? ' active'
                                      : ''
                                  }`}
                                >
                                  ▲
                                </span>
                                <span
                                  className={`payment-sort__triangle down${
                                    isActive && sortConfig.order === 'DESC'
                                      ? ' active'
                                      : ''
                                  }`}
                                >
                                  ▼
                                </span>
                              </button>
                            </div>
                          ) : (
                            <span>{column?.name}</span>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, rowIndex) => (
                      <tr key={`skeleton-${rowIndex}`}>
                        {(transactionData?.tableColumn ?? Array.from({ length: 6 })).map(
                          (_col: any, colIndex: number) => (
                            <td key={colIndex}>
                              <SkeletonBone width="70%" height={14} radius={6} />
                            </td>
                          )
                        )}
                      </tr>
                    ))
                  ) : currentItems?.length ? (
                    currentItems?.map((transaction: any, index: number) => (
                      <motion.tr
                        key={transaction?.id ?? index}
                        variants={tableRowVariants}
                        custom={index}
                        initial="hidden"
                        animate="visible"
                      >
                        <td>{transaction?.orderId || 'N/A'}</td>
                        <td>$ {transaction?.amount ?? '--'}</td>
                        <td>{transaction?.currency || 'USD'}</td>
                        <td className="payment-status">
                          <span
                            className="clickable"
                            onClick={(event) => {
                              event.stopPropagation();
                              setPoId(transaction?.orderId);
                              // setOpen(true);
                            }}
                          >
                            {transaction?.transactionStatus || '--'}
                          </span>
                        </td>
                        <td>
                          {moment(transaction?.createdAt).format('MM/DD/YYYY')}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="payment-view-btn"
                            onClick={() => {
                              window.location.href = `/app/transactions/${transaction?.id}`;
                              trackMixpanelEvent(
                                PPD_TRANSACTION_HISTORY_VIEW_DETAIL,
                                {
                                  id: transaction?.id,
                                }
                              );
                            }}
                          >
                            View
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={
                          transactionData?.tableColumn?.length || 6
                        }
                        className="text-center"
                      >
                        <EmptyState
                          message={
                            selectValue.length
                              ? 'No matching transactions'
                              : 'No Transactions Available'
                          }
                          description={
                            selectValue.length
                              ? EMPTY_STATE_MESSAGES.noSearchResults.description
                              : EMPTY_STATE_MESSAGES.transactions.description
                          }
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <AnimatePresence>
            {currentItems && currentItems?.length > 0 && (
              <motion.div
                className="payment-pagination"
                variants={paginationVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={data?.getTransactions?.items}
                  setItemOffset={setItemOffset}
                  currentPage={itemOffset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {open ? (
          <PaymentStatus poId={poId} onClose={() => setOpen(false)} />
        ) : null}
      </div>
    </motion.section>
  );
};

export default RFQ;
