'use client';
import { useState, useEffect, useRef } from 'react';
import type { UseCasesSectionProps } from 'apps/ppd/types/ppd-services';
import { USE_CASE_TITLE_MAX, USE_CASE_DESCRIPTION_MAX } from './constants';
import styles from './create-service.module.css';

export const UseCasesSection = ({
  useCases,
  draft,
  editingUseCaseId,
  error,
  orderSizes,
  marketGeographies,
  productTypes,
  dropdownsLoading,
  onDraftChange,
  onToggleArray,
  onEditUseCase,
  onCancelEditUseCase,
  onAddUseCase,
  onRemoveUseCase,
  getNameById,
}: UseCasesSectionProps) => {
  const [localTitle, setLocalTitle] = useState(draft.title ?? '');
  const [localDescription, setLocalDescription] = useState(draft.description ?? '');
  const prevDraftId = useRef(draft.id);

  useEffect(() => {
    if (draft.id !== prevDraftId.current) {
      prevDraftId.current = draft.id;
      setLocalTitle(draft.title ?? '');
      setLocalDescription(draft.description ?? '');
    }
  }, [draft.id, draft.title, draft.description]);

  return (
    <>
      <div className={styles.useCaseSummaryList}>
        {useCases.map((useCase) => {
          if (!useCase.title && !useCase.description) return null;
          const isEditing = editingUseCaseId === useCase.id;
          return (
            <div
              key={`${useCase.id}-summary`}
              className={`${styles.useCaseSummaryItem} ${
                isEditing ? styles.useCaseSummaryItemEditing : ''
              }`}
            >
              <div>
                <p className={styles.useCaseSummaryTitle}>
                  {useCase.title || 'Untitled Use Case'}
                </p>
                {useCase.description && (
                  <p className={styles.useCaseSummaryText}>
                    {useCase.description}
                  </p>
                )}
                <div className={styles.useCaseTagRow}>
                  {useCase.productTypes.map((type) => (
                    <span
                      key={`${useCase.id}-${type}`}
                      className={styles.useCaseTag}
                    >
                      {getNameById(type, 'product')}
                    </span>
                  ))}
                  {useCase.orderSize && (
                    <span
                      key={`${useCase.id}-${useCase.orderSize}`}
                      className={styles.useCaseTag}
                    >
                      {getNameById(useCase.orderSize, 'orderSize')}
                    </span>
                  )}
                  {useCase.markets.map((market) => (
                    <span
                      key={`${useCase.id}-${market}`}
                      className={styles.useCaseTag}
                    >
                      {getNameById(market, 'market')}
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.useCaseActions}>
                <button
                  type="button"
                  className={styles.useCaseActionButton}
                  onClick={() => onEditUseCase(useCase.id)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={`${styles.useCaseActionButton} ${styles.useCaseActionDanger}`}
                  onClick={() => onRemoveUseCase(useCase.id)}
                  aria-label="Remove use case"
                  title={
                    useCases.length <= 1
                      ? 'At least one use case is required'
                      : 'Remove use case'
                  }
                  disabled={useCases.length <= 1}
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.useCaseCard}>
        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>
            Use Case Title <span className={styles.required}>*</span>
          </div>
          <input
            className={styles.input}
            placeholder="e.g. Bulk Wheat Packaging"
            maxLength={USE_CASE_TITLE_MAX}
            value={localTitle}
            onChange={(e) => {
              const val = e.target.value.slice(0, USE_CASE_TITLE_MAX);
              setLocalTitle(val);
              onDraftChange('title', val);
            }}
          />
          <p className={styles.helpText} translate="no">
            {localTitle.length}/{USE_CASE_TITLE_MAX}
          </p>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>Order Size</div>
          <select
            className={styles.select}
            value={draft.orderSize}
            onChange={(e) => onDraftChange('orderSize', e.target.value)}
            disabled={dropdownsLoading}
          >
            <option value="">
              {dropdownsLoading ? 'Loading sizes...' : 'Select Size...'}
            </option>
            {orderSizes.map((size) => (
              <option key={size.id} value={size.id}>
                {size.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>
            Applicable Product Types <span className={styles.required}>*</span>
          </div>
          <div className={styles.checkboxGrid}>
            {dropdownsLoading ? (
              <p style={{ gridColumn: '1 / -1', color: '#999' }}>
                Loading product types...
              </p>
            ) : (
              productTypes.map((type) => (
                <label key={type.id} className={styles.checkboxItem}>
                  <input
                    type="checkbox"
                    className={styles.checkboxInput}
                    checked={draft.productTypes.includes(type.id)}
                    onChange={() => onToggleArray('productTypes', type.id)}
                  />
                  {type.name}
                </label>
              ))
            )}
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>Market / Geography</div>
          <div className={styles.checkboxGrid}>
            {dropdownsLoading ? (
              <p style={{ gridColumn: '1 / -1', color: '#999' }}>
                Loading markets...
              </p>
            ) : (
              marketGeographies.map((market) => (
                <label key={market.id} className={styles.checkboxItem}>
                  <input
                    type="checkbox"
                    className={styles.checkboxInput}
                    checked={draft.markets.includes(market.id)}
                    onChange={() => onToggleArray('markets', market.id)}
                  />
                  {market.name}
                </label>
              ))
            )}
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>
            Description <span className={styles.required}>*</span>
          </div>
          <textarea
            className={styles.textarea}
            placeholder="Describe this specific use case..."
            maxLength={USE_CASE_DESCRIPTION_MAX}
            value={localDescription}
            onChange={(e) => {
              const val = e.target.value.slice(0, USE_CASE_DESCRIPTION_MAX);
              setLocalDescription(val);
              onDraftChange('description', val);
            }}
          />
          <p className={styles.helpText} translate="no">
            {localDescription.length}/{USE_CASE_DESCRIPTION_MAX}
          </p>
        </div>
        {error && <p className={styles.errorText}>{error}</p>}
      </div>

      <div className={styles.useCaseCtaRow}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onAddUseCase}
        >
          {editingUseCaseId ? 'Update Use Case' : '+ Add Use Case'}
        </button>
        {editingUseCaseId && (
          <button
            type="button"
            className={styles.useCaseCancelEdit}
            onClick={onCancelEditUseCase}
          >
            Cancel Edit
          </button>
        )}
      </div>
    </>
  );
};
