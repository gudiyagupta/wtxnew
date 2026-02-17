'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import {
  AdditionalNotesCard,
  ContentCard,
  DocumentItem,
  PageHeader,
} from '@wtx/shared/ui';
import styles from './create-service.module.css';
import { CREATE_PPD_SERVICE } from 'apps/ppd/graphql/mutation/query';
import { UPDATE_PPD_SERVICE } from 'apps/ppd/graphql/mutation/services';
import { useServiceDropdowns } from 'apps/ppd/hooks/useServiceDropdowns';
import toast from 'react-hot-toast';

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
  serviceId?: string;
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

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const emptyDraft = (): UseCaseItem => ({
  id: makeId('usecase'),
  title: '',
  orderSize: '',
  productTypes: [],
  markets: [],
  description: '',
});

const ServiceForm = ({ mode = 'create', serviceId, initialData }: ServiceFormProps) => {
  const [createPpdService, { loading: createLoading }] = useMutation(CREATE_PPD_SERVICE);
  const [updatePpdService, { loading: updateLoading }] = useMutation(UPDATE_PPD_SERVICE);
  const { orderSizes, marketGeographies, productTypes, loading: dropdownsLoading } = useServiceDropdowns();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serviceTitle, setServiceTitle] = useState(initialData?.title ?? '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription ?? '');
  const [detailDescription, setDetailDescription] = useState(initialData?.detailDescription ?? '');
  const [useCases, setUseCases] = useState<UseCaseItem[]>(initialData?.useCases ?? []);
  const [useCaseDraft, setUseCaseDraft] = useState<UseCaseItem>(emptyDraft());
  const [useCaseError, setUseCaseError] = useState('');

  const [serviceMedia, setServiceMedia] = useState<DocumentItem[]>(initialData?.serviceMedia ?? []);
  const [complianceDocs, setComplianceDocs] = useState<DocumentItem[]>(initialData?.complianceDocs ?? []);
  const [mediaError, setMediaError] = useState('');
  const [complianceError, setComplianceError] = useState('');
  const [isMediaUploading, setIsMediaUploading] = useState(false);
  const [isComplianceUploading, setIsComplianceUploading] = useState(false);

  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const complianceInputRef = useRef<HTMLInputElement | null>(null);

  const serviceMediaRef = useRef<DocumentItem[]>(serviceMedia);
  const complianceDocsRef = useRef<DocumentItem[]>(complianceDocs);

  // Helper functions for converting IDs to names
  const getProductTypeNameById = (id: string) => productTypes.find((p) => p.id === id)?.name || id;
  const getMarketNameById = (id: string) => marketGeographies.find((m) => m.id === id)?.name || id;
  const getOrderSizeNameById = (id: string) => orderSizes.find((o) => o.id === id)?.name || id;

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
    if (useCaseError) setUseCaseError('');
    setUseCaseDraft((prev) => ({ ...prev, [field]: value }));
  };

  const toggleUseCaseArray = (field: 'productTypes' | 'markets', value: string) => {
    if (useCaseError) setUseCaseError('');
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
    if (!draft.title.trim() || !draft.description.trim() || draft.productTypes.length === 0) {
      setUseCaseError('Use case title, product types, and description are required.');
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
    setUseCaseError('');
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

  const makeDoc = (prefix: string, file: File): DocumentItem => ({
    id: makeId(prefix),
    file,
    name: file.name,
    url: URL.createObjectURL(file),
    type: file.type,
  });

  const uploadDocs = async (docs: DocumentItem[], label: string) => {
    const toastId = toast.loading(`Uploading ${label}...`);
    try {
      if (label === 'service media') setIsMediaUploading(true);
      if (label === 'compliance documents') setIsComplianceUploading(true);
      const uploaded = await Promise.all(
        docs.map(async (doc) => {
          if (!doc.file) return doc;
          const ext = doc.file.name.split('.').pop() || 'bin';
          const key = `WTX-${Math.random().toString(36).substring(2, 15)}.${ext}`;
          const stored: any = await Storage.put(key, doc.file, { contentType: doc.file.type });
          const url = await Storage.get(stored.key, { level: 'public' });
          const cleanUrl = typeof url === 'string' ? url.split('?')[0] : doc.url;
          if (doc.url) URL.revokeObjectURL(doc.url);
          return {
            ...doc,
            id: stored.key,
            name: stored.key,
            type: toMediaType(doc.file.type),
            url: cleanUrl,
          };
        })
      );
      toast.success(`${label} uploaded`);
      return uploaded;
    } catch (err) {
      console.error(err);
      docs.forEach((doc) => doc.url && doc.url.startsWith('blob:') && URL.revokeObjectURL(doc.url));
      toast.error(`Failed to upload ${label}.`);
      return [];
    } finally {
      if (label === 'service media') setIsMediaUploading(false);
      if (label === 'compliance documents') setIsComplianceUploading(false);
      toast.dismiss(toastId);
    }
  };

  const handleMediaFiles = async (files: FileList | null) => {
    if (!files) return;
    setMediaError('');
    const incoming = Array.from(files);
    const validDocs: DocumentItem[] = [];
    let imageCount = serviceMediaCounts.images;
    let videoCount = serviceMediaCounts.videos;

    for (const file of incoming) {
      if (file.size === 0) return setMediaError('One or more files are empty (0 KB). Please upload valid files.');
      if (file.type.startsWith('image/')) {
        if (!['image/jpeg', 'image/png'].includes(file.type)) return setMediaError('Only JPG or PNG images are supported.');
        if (file.size > 5 * 1024 * 1024) return setMediaError('Images must be 5MB or smaller.');
        if (imageCount + 1 > 10) return setMediaError('You can upload up to 10 images.');
        imageCount += 1;
      } else if (file.type.startsWith('video/')) {
        if (file.type !== 'video/mp4') return setMediaError('Only MP4 videos are supported.');
        if (file.size > 50 * 1024 * 1024) return setMediaError('Videos must be 50MB or smaller.');
        if (videoCount + 1 > 3) return setMediaError('You can upload up to 3 videos.');
        videoCount += 1;
      } else {
        return setMediaError('Only images (JPG/PNG) and videos (MP4) are supported.');
      }
      validDocs.push(makeDoc('media', file));
    }

    const uploaded = await uploadDocs(validDocs, 'service media');
    if (uploaded.length) setServiceMedia((prev) => [...prev, ...uploaded]);
  };

  const handleComplianceFiles = async (files: FileList | null) => {
    if (!files) return;
    setComplianceError('');
    const incoming = Array.from(files);
    const validDocs: DocumentItem[] = [];
    let imageCount = complianceCounts.images;
    let pdfCount = complianceCounts.pdfs;

    for (const file of incoming) {
      if (file.size === 0) return setComplianceError('One or more files are empty (0 KB). Please upload valid files.');
      if (file.type === 'application/pdf') {
        if (file.size > 10 * 1024 * 1024) return setComplianceError('PDF files must be 10MB or smaller.');
        if (pdfCount + 1 > 5) return setComplianceError('You can upload up to 5 PDFs.');
        pdfCount += 1;
      } else if (file.type.startsWith('image/')) {
        if (!['image/jpeg', 'image/png'].includes(file.type)) return setComplianceError('Only JPG or PNG images are supported.');
        if (file.size > 5 * 1024 * 1024) return setComplianceError('Images must be 5MB or smaller.');
        if (imageCount + 1 > 5) return setComplianceError('You can upload up to 5 images.');
        imageCount += 1;
      } else {
        return setComplianceError('Only PDF and image files are supported.');
      }
      validDocs.push(makeDoc('compliance', file));
    }

    const uploaded = await uploadDocs(validDocs, 'compliance documents');
    if (uploaded.length) setComplianceDocs((prev) => [...prev, ...uploaded]);
  };

  const handleRemoveDoc = (list: DocumentItem[], setList: (value: DocumentItem[]) => void, id: string) => {
    const target = list.find((doc) => doc.id === id);
    if (target?.url) {
      URL.revokeObjectURL(target.url);
    }
    setList(list.filter((doc) => doc.id !== id));
  };

  const toMediaType = (mimeType?: string) => {
    if (!mimeType) return 'image';
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType === 'application/pdf') return 'pdf';
    return 'image';
  };

  const mapDocumentsToMediaInput = (docs: DocumentItem[]) =>
    docs.map((doc, index) => ({
      id: doc.id,
      url: doc.url,
      type: toMediaType(doc.file?.type ?? doc.type),
      name: doc.name ?? doc.file?.name,
      mimeType: doc.file?.type ?? doc.type,
      size: doc.file?.size,
      durationSeconds: undefined,
      displayOrder: index,
      thumbnailUrl: undefined,
    }));

  const handleSaveService = async () => {
    if (isSubmitting) return;
    if (!serviceTitle.trim() || !shortDescription.trim()) {
      toast.error('Please fill in the required fields.');
      return;
    }
    if (useCases.length < 1) {
      toast.error('Please add at least one use case.');
      return;
    }

    setIsSubmitting(true);
    try {
      const input = {
      title: serviceTitle.trim(),
      shortDescription: shortDescription.trim(),
      detailedDescription: detailDescription.trim(),
      useCases: useCases.map((useCase, index) => ({
        title: useCase.title,
        description: useCase.description,
        displayOrder: index,
        orderSizeRange: useCase.orderSize || undefined,
        productTypes: useCase.productTypes,
        marketGeography: useCase.markets,
      })),
      serviceMedia: mapDocumentsToMediaInput(serviceMedia),
      complianceDocuments: mapDocumentsToMediaInput(complianceDocs),
      };

      const toastId = toast.loading(mode === 'edit' ? 'Updating service...' : 'Saving service...');
      try {
        if (mode === 'edit' && serviceId) {
          // Update existing service
          const updateInput = {
            ...input,
            id: serviceId,
          };
          const res = await updatePpdService({ variables: { input: updateInput } });
          if (res?.data?.updatePpdService?.success) {
            toast.success(res.data.updatePpdService.message || 'Service updated successfully.');
            window.location.href = '/app/services';
          } else {
            toast.error(res?.data?.updatePpdService?.message || 'Failed to update service.');
          }
        } else {
          // Create new service
          const res = await createPpdService({ variables: { input } });
          if (res?.data?.createPpdService?.success) {
            toast.success(res.data.createPpdService.message || 'Service created.');
            window.location.href = '/app/services';
          } else {
            toast.error(res?.data?.createPpdService?.message || 'Failed to create service.');
          }
        }
      } finally {
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || `Error ${mode === 'edit' ? 'updating' : 'creating'} service.`);
    } finally {
      setIsSubmitting(false);
    }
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
                          {getProductTypeNameById(type)}
                        </span>
                      ))}
                      {useCase.orderSize && (
                        <span key={`${useCase.id}-${useCase.orderSize}`} className={styles.useCaseTag}>
                          {getOrderSizeNameById(useCase.orderSize)}
                        </span>
                      )}
                      {useCase.markets.map((market) => (
                        <span key={`${useCase.id}-${market}`} className={styles.useCaseTag}>
                          {getMarketNameById(market)}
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
                  <p style={{ gridColumn: '1 / -1', color: '#999' }}>Loading product types...</p>
                ) : (
                  productTypes.map((type) => (
                    <label key={type.id} className={styles.checkboxItem}>
                      <input
                        type="checkbox"
                        className={`form-check-input ${styles.checkboxInput}`}
                        checked={useCaseDraft.productTypes.includes(type.id)}
                        onChange={() => toggleUseCaseArray('productTypes', type.id)}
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
                        checked={useCaseDraft.markets.includes(market.id)}
                        onChange={() => toggleUseCaseArray('markets', market.id)}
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
                value={useCaseDraft.description}
                onChange={(event) =>
                  handleUseCaseChange('description', event.target.value.slice(0, USE_CASE_DESCRIPTION_MAX))
                }
              />
              <p className={styles.helpText}>
                {useCaseDraft.description.length}/{USE_CASE_DESCRIPTION_MAX}
              </p>
            </div>
            {useCaseError && <p className={styles.errorText}>{useCaseError}</p>}
          </div>

          <button type="button" className={styles.secondaryButton} onClick={handleAddUseCase}>
            + Add Use Case
          </button>
        </ContentCard>

        <AdditionalNotesCard
          title="Service Media"
          showNotes={false}
          documents={serviceMedia}
          uploadDisabled={isMediaUploading}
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
          uploadDisabled={isComplianceUploading}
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
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSaveService}
            disabled={createLoading || isSubmitting}
          >
            {isEdit ? 'Update Service' : 'Save Service'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ServiceForm;
