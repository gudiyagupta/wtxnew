'use client';

import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { AdditionalNotesCard, ContentCard, PageHeader } from '@wtx/shared/ui';
import styles from './create-service.module.css';
import { CREATE_PPD_SERVICE, UPDATE_PPD_SERVICE } from '../service-queries';
import { DETAIL_DESCRIPTION_MIN } from './constants';
import { useServiceDropdowns } from 'apps/ppd/hooks/useServiceDropdowns';
import toast from 'react-hot-toast';
import { useDocumentManager } from './useDocumentManager';
import { useUseCaseManager } from './useUseCaseManager';
import { BasicInfoSection } from './BasicInfoSection';
import { UseCasesSection } from './UseCasesSection';
import { mapDocumentsToMediaInput } from './utils';
import type { ServiceFormData } from 'apps/ppd/types/ppd-services';

type ServiceFormProps = {
  mode?: 'create' | 'edit';
  serviceId?: string;
  initialData?: ServiceFormData;
  backHref?: string;
};

const ServiceForm = ({ mode = 'create', serviceId, initialData, backHref }: ServiceFormProps) => {
  // Mutations
  const [createPpdService, { loading: createLoading }] = useMutation(CREATE_PPD_SERVICE);
  const [updatePpdService, { loading: updateLoading }] = useMutation(UPDATE_PPD_SERVICE);
  const { orderSizes, marketGeographies, productTypes, loading: dropdownsLoading } = useServiceDropdowns();

  // Local state
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [shortDesc, setShortDesc] = useState(initialData?.shortDescription ?? '');
  const [detailDesc, setDetailDesc] = useState(initialData?.detailDescription ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const resolvedBackHref = backHref?.startsWith('/app/') ? backHref : '/app/services';

  // Custom hooks
  const media = useDocumentManager(initialData?.serviceMedia ?? [], 'media');
  const compliance = useDocumentManager(initialData?.complianceDocs ?? [], 'compliance');
  const useCases = useUseCaseManager(initialData?.useCases ?? []);

  // Helper function to get names by ID
  const getNameById = (id: string, type: 'product' | 'market' | 'orderSize'): string => {
    if (type === 'product') return productTypes.find((p) => p.id === id)?.name || id;
    if (type === 'market') return marketGeographies.find((m) => m.id === id)?.name || id;
    if (type === 'orderSize') return orderSizes.find((o) => o.id === id)?.name || id;
    return id;
  };

  const handleSaveService = async () => {
    if (isSubmitting) return;
    if (!title.trim() || !shortDesc.trim()) {
      toast.error('Please fill in the required fields.');
      return;
    }
    if (detailDesc.trim().length > 0 && detailDesc.trim().length < DETAIL_DESCRIPTION_MIN) {
      toast.error(`Detailed Description must be at least ${DETAIL_DESCRIPTION_MIN} characters.`);
      return;
    }
    if (useCases.useCases.length < 1) {
      toast.error('Please add at least one use case.');
      return;
    }

    setIsSubmitting(true);
    try {
      const input = {
        title: title.trim(),
        shortDescription: shortDesc.trim(),
        detailedDescription: detailDesc.trim(),
        useCases: useCases.useCases.map((useCase, index) => ({
          title: useCase.title,
          description: useCase.description,
          displayOrder: index,
          orderSizeRange: useCase.orderSize || undefined,
          productTypes: useCase.productTypes,
          marketGeography: useCase.markets,
        })),
        serviceMedia: mapDocumentsToMediaInput(media.documents),
        complianceDocuments: mapDocumentsToMediaInput(compliance.documents),
      };

      const toastId = toast.loading(mode === 'edit' ? 'Updating service...' : 'Saving service...');
      try {
        if (mode === 'edit' && serviceId) {
          const updateInput = { ...input, id: serviceId };
          const res = await updatePpdService({ variables: { input: updateInput } });
          if (res?.data?.updatePpdService?.success) {
            toast.success(res.data.updatePpdService.message || 'Service updated successfully.');
            window.location.href = resolvedBackHref;
          } else {
            toast.error(res?.data?.updatePpdService?.message || 'Failed to update service.');
          }
        } else {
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

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <PageHeader
          title={mode === 'edit' ? 'Edit Service' : 'Add New Service'}
          onBack={() => (window.location.href = resolvedBackHref)}
        />

        <ContentCard title="Basic Information">
          <p className={styles.cardDescription}>Provide the core details about your service.</p>
          <BasicInfoSection
            title={title}
            shortDescription={shortDesc}
            detailDescription={detailDesc}
            onTitleChange={setTitle}
            onShortDescChange={setShortDesc}
            onDetailDescChange={setDetailDesc}
          />
        </ContentCard>

        <ContentCard title="Use Cases">
          <p className={styles.cardDescription}>
            Define specific scenarios where this service is applicable (Min 1 required).
          </p>
          <UseCasesSection
            useCases={useCases.useCases}
            draft={useCases.draft}
            editingUseCaseId={useCases.editingUseCaseId}
            error={useCases.error}
            orderSizes={orderSizes}
            marketGeographies={marketGeographies}
            productTypes={productTypes}
            dropdownsLoading={dropdownsLoading}
            onDraftChange={useCases.handleChange}
            onToggleArray={useCases.toggleArray}
            onEditUseCase={useCases.editUseCase}
            onCancelEditUseCase={useCases.cancelEditUseCase}
            onAddUseCase={useCases.addUseCase}
            onRemoveUseCase={useCases.removeUseCase}
            getNameById={getNameById}
          />
        </ContentCard>

        <AdditionalNotesCard
          title="Service Media"
          showNotes={false}
          documents={media.documents}
          uploadDisabled={media.isUploading}
          onAddDocument={() => media.inputRef.current?.click()}
          onRemoveDocument={media.removeDocument}
          onDocumentsChange={media.setDocuments}
          uploadHint="Up to 10 images (JPG/PNG, 5MB each) and 3 videos (MP4, 50MB each). Drag to reorder."
          maxDocuments={13}
        />
        {media.error && <p className={styles.errorText}>{media.error}</p>}
        <input
          ref={media.inputRef}
          type="file"
          accept="image/jpeg,image/png,video/mp4"
          multiple
          onChange={(e) => {
            media.validateAndAddFiles(e.target.files);
            if (media.inputRef.current) media.inputRef.current.value = '';
          }}
          style={{ display: 'none' }}
        />

        <AdditionalNotesCard
          title="Compliance & Certificates"
          showNotes={false}
          documents={compliance.documents}
          uploadDisabled={compliance.isUploading}
          onAddDocument={() => compliance.inputRef.current?.click()}
          onRemoveDocument={compliance.removeDocument}
          onDocumentsChange={compliance.setDocuments}
          uploadHint="PDF (10MB, max 5) or images (JPG/PNG, 5MB, max 5). Drag to reorder."
          maxDocuments={10}
        />
        {compliance.error && <p className={styles.errorText}>{compliance.error}</p>}
        <input
          ref={compliance.inputRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          multiple
          onChange={(e) => {
            compliance.validateAndAddFiles(e.target.files);
            if (compliance.inputRef.current) compliance.inputRef.current.value = '';
          }}
          style={{ display: 'none' }}
        />

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => (window.location.href = resolvedBackHref)}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSaveService}
            disabled={createLoading || updateLoading || isSubmitting}
          >
            {mode === 'edit' ? 'Update Service' : 'Save Service'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ServiceForm;
