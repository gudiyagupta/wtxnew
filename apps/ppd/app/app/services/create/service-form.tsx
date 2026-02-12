'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdditionalNotesCard,
  ContentCard,
  DocumentItem,
  PageHeader,
} from '@wtx/shared/ui';
import styles from './create-service.module.css';

type UseCaseItem = {
  id: string;
  title: string;
  orderSize: string;
  productTypes: string[];
  markets: string[];
  description: string;
};

export type ServiceFormData = {
  title: string;
  shortDescription: string;
  detailDescription: string;
  useCases: UseCaseItem[];
  serviceMedia: DocumentItem[];
  complianceDocs: DocumentItem[];
};

type ServiceFormProps = {
  mode?: 'create' | 'edit';
  initialData?: ServiceFormData;
};

const SERVICE_TITLE_MAX = 30;
const SHORT_DESCRIPTION_MAX = 120;
const DETAIL_DESCRIPTION_MAX = 1000;
const USE_CASE_TITLE_MAX = 30;
const USE_CASE_DESCRIPTION_MAX = 120;

const productTypes = [
  'Fruits',
  'Vegetables',
  'Beverages',
  'Grains',
  'Pulses',
  'Powders',
  'Frozen Products',
  'Dairy',
  'Oils',
  'Spices',
];

const markets = ['USA', 'Europe', 'Middle East', 'Asia', 'Africa', 'Global'];

const orderSizes = ['Sample', 'Small Batch', 'Medium Scale', 'Bulk'];

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const emptyDraft = (): UseCaseItem => ({
  id: makeId('usecase'),
  title: '',
  orderSize: '',
  productTypes: [],
  markets: [],
  description: '',
});

const ServiceForm = ({ mode = 'create', initialData }: ServiceFormProps) => {
  const [serviceTitle, setServiceTitle] = useState(initialData?.title ?? '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription ?? '');
  const [detailDescription, setDetailDescription] = useState(initialData?.detailDescription ?? '');
  const [useCases, setUseCases] = useState<UseCaseItem[]>(initialData?.useCases ?? []);
  const [useCaseDraft, setUseCaseDraft] = useState<UseCaseItem>(emptyDraft());

  const [serviceMedia, setServiceMedia] = useState<DocumentItem[]>(initialData?.serviceMedia ?? []);
  const [complianceDocs, setComplianceDocs] = useState<DocumentItem[]>(initialData?.complianceDocs ?? []);
  const [mediaError, setMediaError] = useState('');
  const [complianceError, setComplianceError] = useState('');

  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const complianceInputRef = useRef<HTMLInputElement | null>(null);

  const serviceMediaRef = useRef<DocumentItem[]>(serviceMedia);
  const complianceDocsRef = useRef<DocumentItem[]>(complianceDocs);

  useEffect(() => {
    serviceMediaRef.current = serviceMedia;
  }, [serviceMedia]);

  useEffect(() => {
    complianceDocsRef.current = complianceDocs;
  }, [complianceDocs]);

  useEffect(() => {
    return () => {
      serviceMediaRef.current.forEach((doc) => doc.url && URL.revokeObjectURL(doc.url));
      complianceDocsRef.current.forEach((doc) => doc.url && URL.revokeObjectURL(doc.url));
    };
  }, []);

  const handleUseCaseChange = (field: keyof UseCaseItem, value: string | string[]) => {
    setUseCaseDraft((prev) => ({ ...prev, [field]: value }));
  };

  const toggleUseCaseArray = (field: 'productTypes' | 'markets', value: string) => {
    setUseCaseDraft((prev) => {
      const current = prev[field];
      const next = current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  };

  const handleAddUseCase = () => {
    const draft = useCaseDraft;
    if (!draft.title && !draft.description && draft.productTypes.length === 0 && draft.markets.length === 0) {
      return;
    }
    setUseCases((prev) => [
      ...prev,
      {
        ...draft,
        id: makeId('usecase'),
      },
    ]);
    setUseCaseDraft(emptyDraft());
  };

  const handleRemoveUseCase = (id: string) => {
    setUseCases((prev) => {
      return prev.filter((item) => item.id !== id);
    });
  };

  const serviceMediaCounts = useMemo(() => {
    const images = serviceMedia.filter((doc) => doc.type?.startsWith('image')).length;
    const videos = serviceMedia.filter((doc) => doc.type?.startsWith('video')).length;
    return { images, videos };
  }, [serviceMedia]);

  const complianceCounts = useMemo(() => {
    const images = complianceDocs.filter((doc) => doc.type?.startsWith('image')).length;
    const pdfs = complianceDocs.filter((doc) => doc.type === 'application/pdf').length;
    return { images, pdfs };
  }, [complianceDocs]);

  const handleMediaFiles = (files: FileList | null) => {
    if (!files) return;
    setMediaError('');

    const incoming = Array.from(files);
    const validDocs: DocumentItem[] = [];
    let errorMessage = '';
    let imageCount = serviceMediaCounts.images;
    let videoCount = serviceMediaCounts.videos;

    for (const file of incoming) {
      if (file.size === 0) {
        errorMessage = 'One or more files are empty (0 KB). Please upload valid files.';
        break;
      }

      if (file.type.startsWith('image')) {
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
          errorMessage = 'Only JPG or PNG images are supported.';
          break;
        }
        if (file.size > 5 * 1024 * 1024) {
          errorMessage = 'Images must be 5MB or smaller.';
          break;
        }
        if (imageCount + 1 > 10) {
          errorMessage = 'You can upload up to 10 images.';
          break;
        }
        imageCount += 1;
      } else if (file.type.startsWith('video')) {
        if (file.type !== 'video/mp4') {
          errorMessage = 'Only MP4 videos are supported.';
          break;
        }
        if (file.size > 50 * 1024 * 1024) {
          errorMessage = 'Videos must be 50MB or smaller.';
          break;
        }
        if (videoCount + 1 > 3) {
          errorMessage = 'You can upload up to 3 videos.';
          break;
        }
        videoCount += 1;
      } else {
        errorMessage = 'Only images (JPG/PNG) and videos (MP4) are supported.';
        break;
      }

      validDocs.push({
        id: makeId('media'),
        file,
        name: file.name,
        url: URL.createObjectURL(file),
        type: file.type,
      });
    }

    if (errorMessage) {
      setMediaError(errorMessage);
      return;
    }

    setServiceMedia((prev) => [...prev, ...validDocs]);
  };

  const handleComplianceFiles = (files: FileList | null) => {
    if (!files) return;
    setComplianceError('');

    const incoming = Array.from(files);
    const validDocs: DocumentItem[] = [];
    let errorMessage = '';
    let imageCount = complianceCounts.images;
    let pdfCount = complianceCounts.pdfs;

    for (const file of incoming) {
      if (file.size === 0) {
        errorMessage = 'One or more files are empty (0 KB). Please upload valid files.';
        break;
      }

      if (file.type === 'application/pdf') {
        if (file.size > 10 * 1024 * 1024) {
          errorMessage = 'PDF files must be 10MB or smaller.';
          break;
        }
        if (pdfCount + 1 > 5) {
          errorMessage = 'You can upload up to 5 PDFs.';
          break;
        }
        pdfCount += 1;
      } else if (file.type.startsWith('image')) {
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
          errorMessage = 'Only JPG or PNG images are supported.';
          break;
        }
        if (file.size > 5 * 1024 * 1024) {
          errorMessage = 'Images must be 5MB or smaller.';
          break;
        }
        if (imageCount + 1 > 5) {
          errorMessage = 'You can upload up to 5 images.';
          break;
        }
        imageCount += 1;
      } else {
        errorMessage = 'Only PDF and image files are supported.';
        break;
      }

      validDocs.push({
        id: makeId('compliance'),
        file,
        name: file.name,
        url: URL.createObjectURL(file),
        type: file.type,
      });
    }

    if (errorMessage) {
      setComplianceError(errorMessage);
      return;
    }

    setComplianceDocs((prev) => [...prev, ...validDocs]);
  };

  const handleRemoveDoc = (list: DocumentItem[], setList: (value: DocumentItem[]) => void, id: string) => {
    const target = list.find((doc) => doc.id === id);
    if (target?.url) {
      URL.revokeObjectURL(target.url);
    }
    setList(list.filter((doc) => doc.id !== id));
  };

  const isEdit = mode === 'edit';

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <PageHeader
          title={isEdit ? 'Edit Service' : 'Add New Service'}
          onBack={() => {
            window.location.href = '/app/services';
          }}
        />

        <ContentCard title="Basic Information">
          <p className={styles.cardDescription}>
            Provide the core details about your service.
          </p>
          <div className={styles.formGrid}>
            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                Service Title <span className={styles.required}>*</span>
              </div>
              <input
                className={styles.input}
                placeholder="e.g. Export-Ready"
                maxLength={SERVICE_TITLE_MAX}
                value={serviceTitle}
                onChange={(event) => setServiceTitle(event.target.value.slice(0, SERVICE_TITLE_MAX))}
              />
              <p className={styles.helpText}>{serviceTitle.length}/{SERVICE_TITLE_MAX}</p>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                Short Description <span className={styles.required}>*</span>
              </div>
              <textarea
                className={styles.textarea}
                placeholder="Brief overview for listing cards..."
                maxLength={SHORT_DESCRIPTION_MAX}
                value={shortDescription}
                onChange={(event) => setShortDescription(event.target.value.slice(0, SHORT_DESCRIPTION_MAX))}
              />
              <p className={styles.helpText}>{shortDescription.length}/{SHORT_DESCRIPTION_MAX}</p>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>Detailed Description</div>
              <textarea
                className={styles.textarea}
                placeholder="Full explanation of the capability..."
                maxLength={DETAIL_DESCRIPTION_MAX}
                value={detailDescription}
                onChange={(event) => setDetailDescription(event.target.value.slice(0, DETAIL_DESCRIPTION_MAX))}
              />
              <p className={styles.helpText}>{detailDescription.length}/{DETAIL_DESCRIPTION_MAX}</p>
            </div>
          </div>
        </ContentCard>

        <ContentCard title="Use Cases">
          <p className={styles.cardDescription}>
            Define specific scenarios where this service is applicable (Min 1 required).
          </p>

          <div className={styles.useCaseSummaryList}>
            {useCases.map((useCase) => {
              if (!useCase.title && !useCase.description) return null;
              return (
                <div key={`${useCase.id}-summary`} className={styles.useCaseSummaryItem}>
                  <div>
                    <p className={styles.useCaseSummaryTitle}>
                      {useCase.title || 'Untitled Use Case'}
                    </p>
                    {useCase.description && (
                      <p className={styles.useCaseSummaryText}>{useCase.description}</p>
                    )}
                    <div className={styles.useCaseTagRow}>
                      {useCase.productTypes.map((type) => (
                        <span key={`${useCase.id}-${type}`} className={styles.useCaseTag}>
                          {type}
                        </span>
                      ))}
                      {useCase.markets.map((market) => (
                        <span key={`${useCase.id}-${market}`} className={styles.useCaseTag}>
                          {market}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.useCaseRemove}
                    onClick={() => handleRemoveUseCase(useCase.id)}
                    aria-label="Remove use case"
                    title={useCases.length <= 1 ? 'At least one use case is required' : 'Remove use case'}
                    disabled={useCases.length <= 1}
                  >
                    Ã—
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
                value={useCaseDraft.title}
                onChange={(event) =>
                  handleUseCaseChange('title', event.target.value.slice(0, USE_CASE_TITLE_MAX))
                }
              />
              <p className={styles.helpText}>{useCaseDraft.title.length}/{USE_CASE_TITLE_MAX}</p>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>Order Size</div>
              <select
                className={styles.select}
                value={useCaseDraft.orderSize}
                onChange={(event) => handleUseCaseChange('orderSize', event.target.value)}
              >
                <option value="">Select Size...</option>
                {orderSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                Applicable Product Types <span className={styles.required}>*</span>
              </div>
              <div className={styles.checkboxGrid}>
                {productTypes.map((type) => (
                  <label key={type} className={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      className={`form-check-input ${styles.checkboxInput}`}
                      checked={useCaseDraft.productTypes.includes(type)}
                      onChange={() => toggleUseCaseArray('productTypes', type)}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>Market / Geography</div>
              <div className={styles.checkboxGrid}>
                {markets.map((market) => (
                  <label key={market} className={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      className={`form-check-input ${styles.checkboxInput}`}
                      checked={useCaseDraft.markets.includes(market)}
                      onChange={() => toggleUseCaseArray('markets', market)}
                    />
                    {market}
                  </label>
                ))}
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
                value={useCaseDraft.description}
                onChange={(event) =>
                  handleUseCaseChange('description', event.target.value.slice(0, USE_CASE_DESCRIPTION_MAX))
                }
              />
              <p className={styles.helpText}>
                {useCaseDraft.description.length}/{USE_CASE_DESCRIPTION_MAX}
              </p>
            </div>
          </div>

          <button type="button" className={styles.secondaryButton} onClick={handleAddUseCase}>
            + Add Use Case
          </button>
        </ContentCard>

        <AdditionalNotesCard
          title="Service Media"
          showNotes={false}
          documents={serviceMedia}
          onAddDocument={() => mediaInputRef.current?.click()}
          onRemoveDocument={(id) => handleRemoveDoc(serviceMedia, setServiceMedia, id)}
          onDocumentsChange={setServiceMedia}
          uploadHint="You can upload up to 10 images (JPG/PNG, 5MB each) and 3 videos (MP4, 50MB each, max 60 sec). Drag to reorder. First item becomes the service thumbnail."
          maxDocuments={13}
        />
        {mediaError && <p className={styles.errorText}>{mediaError}</p>}
        <input
          ref={mediaInputRef}
          type="file"
          accept="image/jpeg,image/png,video/mp4"
          multiple
          onChange={(event) => {
            handleMediaFiles(event.target.files);
            if (mediaInputRef.current) {
              mediaInputRef.current.value = '';
            }
          }}
          style={{ display: 'none' }}
        />

        <AdditionalNotesCard
          title="Compliance & Certificates"
          showNotes={false}
          documents={complianceDocs}
          onAddDocument={() => complianceInputRef.current?.click()}
          onRemoveDocument={(id) => handleRemoveDoc(complianceDocs, setComplianceDocs, id)}
          onDocumentsChange={setComplianceDocs}
          uploadHint="Upload regulatory documents (PDF up to 10MB, max 5) or images (JPG/PNG up to 5MB, max 5). Drag to reorder."
          maxDocuments={10}
        />
        {complianceError && <p className={styles.errorText}>{complianceError}</p>}
        <input
          ref={complianceInputRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          multiple
          onChange={(event) => {
            handleComplianceFiles(event.target.files);
            if (complianceInputRef.current) {
              complianceInputRef.current.value = '';
            }
          }}
          style={{ display: 'none' }}
        />

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => {
              window.location.href = '/app/services';
            }}
          >
            Cancel
          </button>
          <button type="button" className={styles.saveButton}>
            {isEdit ? 'Update Service' : 'Save Service'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ServiceForm;
