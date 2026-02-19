import styles from './create-service.module.css';
import { UseCaseItem } from './useUseCaseManager';
import { USE_CASE_TITLE_MAX, USE_CASE_DESCRIPTION_MAX } from './constants';

type OrderSize = { id: string; name: string };
type Market = { id: string; name: string };
type ProductType = { id: string; name: string };

type UseCasesSectionProps = {
  useCases: UseCaseItem[];
  draft: UseCaseItem;
  error: string;
  orderSizes: OrderSize[];
  marketGeographies: Market[];
  productTypes: ProductType[];
  dropdownsLoading: boolean;
  onDraftChange: (field: keyof UseCaseItem, value: string | string[]) => void;
  onToggleArray: (field: 'productTypes' | 'markets', value: string) => void;
  onAddUseCase: () => void;
  onRemoveUseCase: (id: string) => void;
  getNameById: (id: string, type: 'product' | 'market' | 'orderSize') => string;
};

export const UseCasesSection = ({
  useCases,
  draft,
  error,
  orderSizes,
  marketGeographies,
  productTypes,
  dropdownsLoading,
  onDraftChange,
  onToggleArray,
  onAddUseCase,
  onRemoveUseCase,
  getNameById,
}: UseCasesSectionProps) => {
  return (
    <>
      <div className={styles.useCaseSummaryList}>
        {useCases.map((useCase) => {
          if (!useCase.title && !useCase.description) return null;
          return (
            <div key={`${useCase.id}-summary`} className={styles.useCaseSummaryItem}>
              <div>
                <p className={styles.useCaseSummaryTitle}>{useCase.title || 'Untitled Use Case'}</p>
                {useCase.description && <p className={styles.useCaseSummaryText}>{useCase.description}</p>}
                <div className={styles.useCaseTagRow}>
                  {useCase.productTypes.map((type) => (
                    <span key={`${useCase.id}-${type}`} className={styles.useCaseTag}>
                      {getNameById(type, 'product')}
                    </span>
                  ))}
                  {useCase.orderSize && (
                    <span key={`${useCase.id}-${useCase.orderSize}`} className={styles.useCaseTag}>
                      {getNameById(useCase.orderSize, 'orderSize')}
                    </span>
                  )}
                  {useCase.markets.map((market) => (
                    <span key={`${useCase.id}-${market}`} className={styles.useCaseTag}>
                      {getNameById(market, 'market')}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className={styles.useCaseRemove}
                onClick={() => onRemoveUseCase(useCase.id)}
                aria-label="Remove use case"
                title={useCases.length <= 1 ? 'At least one use case is required' : 'Remove use case'}
                disabled={useCases.length <= 1}
              >
                ×
              </button>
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
            value={draft.title}
            onChange={(e) => onDraftChange('title', e.target.value.slice(0, USE_CASE_TITLE_MAX))}
          />
          <p className={styles.helpText}>
            {draft.title.length}/{USE_CASE_TITLE_MAX}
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
            <option value="">{dropdownsLoading ? 'Loading sizes...' : 'Select Size...'}</option>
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
              <p style={{ gridColumn: '1 / -1', color: '#999' }}>Loading product types...</p>
            ) : (
              productTypes.map((type) => (
                <label key={type.id} className={styles.checkboxItem}>
                  <input
                    type="checkbox"
                    className={`form-check-input ${styles.checkboxInput}`}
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
              <p style={{ gridColumn: '1 / -1', color: '#999' }}>Loading markets...</p>
            ) : (
              marketGeographies.map((market) => (
                <label key={market.id} className={styles.checkboxItem}>
                  <input
                    type="checkbox"
                    className={`form-check-input ${styles.checkboxInput}`}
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
            value={draft.description}
            onChange={(e) => onDraftChange('description', e.target.value.slice(0, USE_CASE_DESCRIPTION_MAX))}
          />
          <p className={styles.helpText}>
            {draft.description.length}/{USE_CASE_DESCRIPTION_MAX}
          </p>
        </div>
        {error && <p className={styles.errorText}>{error}</p>}
      </div>

      <button type="button" className={styles.secondaryButton} onClick={onAddUseCase}>
        + Add Use Case
      </button>
    </>
  );
};
