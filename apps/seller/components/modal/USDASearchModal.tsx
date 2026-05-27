'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useLazyQuery } from '@apollo/client';
import { debounce } from 'lodash';
import { FIND_USDA_ACTION } from '../../graphql/mutation/auth';
import CustomPaginationSeller from '../pagination/CustomPaginationSeller';
import styles from './USDASearchModal.module.css';

interface USDAEntity {
  name: string;
  address: string;
  streetLine1: string;
  state: string;
  city: string;
  stateCode: string;
  zipcode: string;
  sellerId: string;
}

interface USDASearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (entity: USDAEntity) => void;
}

const LIMIT = 10;

const USDASearchModal = ({ isOpen, onClose, onSelect }: USDASearchModalProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entities, setEntities] = useState<USDAEntity[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [findUSDA] = useLazyQuery(FIND_USDA_ACTION, {
    fetchPolicy: 'network-only',
    onCompleted: (data) => {
      setLoading(false);
      if (data?.findUSDA?.success) {
        setEntities(data?.findUSDA?.data || []);
        setTotalCount(data?.findUSDA?.totalCount || 0);
      } else {
        setEntities([]);
        setTotalCount(0);
      }
    },
    onError: () => {
      setLoading(false);
      setEntities([]);
      setTotalCount(0);
    },
  });

  const fetchEntities = useCallback(
    (name: string, page: number) => {
      setLoading(true);
      findUSDA({
        variables: {
          input: {
            name: name.trim(),
            page,
            limit: LIMIT,
          },
        },
      });
    },
    [findUSDA]
  );

  // Debounced search for input changes
  const debouncedFetch = useCallback(
    debounce((name: string) => {
      setCurrentPage(1);
      fetchEntities(name, 1);
    }, 500),
    [fetchEntities]
  );

  // Clean up debounce on unmount
  useEffect(() => {
    return () => {
      debouncedFetch.cancel();
    };
  }, [debouncedFetch]);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    setEntities([]);
    setTotalCount(0);
    setCurrentPage(1);
    debouncedFetch(value);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchEntities(searchValue, page);
  };

  // Handle row click
  const handleRowClick = (entity: USDAEntity) => {
    onSelect(entity);
    onClose();
  };

  // Fetch initial data and focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchValue('');
      setEntities([]);
      setTotalCount(0);
      setCurrentPage(1);
      fetchEntities('', 1);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getEntityAddress = (entity: USDAEntity) => {
    return `${entity.streetLine1 || ''}, ${entity.city || ''}, ${entity.state || ''} - ${entity.zipcode || ''}`;
  };

  return (
    <div
      className={styles.modalOverlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="usda-modal-title"
    >
      <div className={styles.modalContainer}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h5 id="usda-modal-title" className={styles.modalTitle}>
            Search USDA Entity
          </h5>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Search */}
        <div className={styles.searchWrapper}>
          <input
            ref={inputRef}
            type="text"
            className={styles.searchInput}
            placeholder="Search by entity name..."
            value={searchValue}
            onChange={handleSearchChange}
          />
        </div>

        {/* Table */}
        <div className={styles.tableWrapper}>
          {loading ? (
            <div className={styles.loadingState}>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              Searching...
            </div>
          ) : entities.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                {entities.map((entity, index) => (
                  <tr
                    key={`${entity.sellerId}-${index}`}
                    onClick={() => handleRowClick(entity)}
                  >
                    <td>{entity.name}</td>
                    <td>{getEntityAddress(entity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.emptyState}>
              No entities found.
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalCount > LIMIT && (
          <div className={styles.paginationWrapper}>
            <CustomPaginationSeller
              totalItems={totalCount}
              currentPage={currentPage - 1}
              pageSize={LIMIT}
              onPageChange={(selected) => handlePageChange(selected + 1)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default USDASearchModal;
