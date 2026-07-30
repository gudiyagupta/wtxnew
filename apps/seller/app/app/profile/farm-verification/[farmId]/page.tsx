'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import clsx from 'clsx';
import { Spinner, PageHeader } from '@wtx/shared/ui';
import { FileUploadSection } from '../../../../../components/farm-verification/FileUploadSection';
import { FarmInfoCard } from '../../../../../components/farm-verification/FarmInfoCard';
import { ReviewProcessInfo } from '../../../../../components/farm-verification/ReviewProcessInfo';
import {
  VerificationStatus,
  VerificationType,
  type FarmVerificationFormData,
  type FarmInfo,
  type UploadedFile,
  type FileUploadConfig,
} from '../../../../../components/farm-verification/types';
import { ButtonSpinner } from '../../../../../components';
import styles from './page.module.css';
import { GET_SELLER_FARM_DETAIL } from 'apps/seller/graphql/queries/profile';
import { APPLY_FOR_FARM_VERIFICATION } from 'apps/seller/graphql/mutation/farm-verification';

// Utility function to get verification status
const getVerificationStatus = (
  wtxFarmStatus: string | null | undefined,
  verificationStatus: string | null | undefined
): VerificationStatus => {
  const status = wtxFarmStatus || verificationStatus;
  if (!status) {
    return VerificationStatus.NOT_APPLIED;
  }
  const upperStatus = status.toUpperCase();
  return Object.values(VerificationStatus).includes(upperStatus as VerificationStatus)
    ? (upperStatus as VerificationStatus)
    : VerificationStatus.NOT_APPLIED;
};

const extractUploadedFileUrl = (value: unknown): string | null => {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'object' && value !== null && 'url' in value) {
    const fileUrl = (value as { url?: unknown }).url;
    return typeof fileUrl === 'string' ? fileUrl : null;
  }

  return null;
};

const extractUploadedFileUrls = (value: unknown): string[] | null => {
  if (!value) {
    return null;
  }

  const values = Array.isArray(value) ? value : [value];
  const urls = values
    .map((item) => extractUploadedFileUrl(item))
    .filter((url): url is string => Boolean(url));

  return urls.length ? urls : null;
};

const sanitizeFarmVerificationVariables = (variables: {
  farmId: string;
  applicationInput: {
    ownerShipProof: unknown;
    complianceCertificate: unknown;
    otherDocuments: unknown;
    farmVideo: unknown;
  };
}) => ({
  farmId: variables.farmId,
  applicationInput: {
    ownerShipProof: extractUploadedFileUrl(
      variables.applicationInput.ownerShipProof
    ),
    complianceCertificate: extractUploadedFileUrls(
      variables.applicationInput.complianceCertificate
    ),
    otherDocuments: extractUploadedFileUrls(
      variables.applicationInput.otherDocuments
    ),
    farmVideo: extractUploadedFileUrl(variables.applicationInput.farmVideo),
  },
});

const FarmVerificationPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const farmId = params?.farmId as string;
  const [sellerId, setSellerId] = useState<string | null>(null);

  const [formData, setFormData] = useState<FarmVerificationFormData>({
    ownershipProof: null,
    complianceCertificates: [],
    farmPhotos: [],
    farmVideo: null,
    consent: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get sellerId on client side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userId = Cookies.get('userId') || null;
      setSellerId(userId);
    }
  }, []);

  // Fetch farm details
  const {
    loading: farmLoading,
    data: farmData,
    error: farmError,
  } = useQuery(GET_SELLER_FARM_DETAIL, {
    variables: {
      // sellerId,
      farmId,
    },
    skip: !sellerId || !farmId,
    fetchPolicy: 'network-only',
  });

  const [applyForVerification] = useMutation(APPLY_FOR_FARM_VERIFICATION);

  const farm: FarmInfo | null = farmData?.getFarmDetails?.data || null;
  const verificationStatus = farm
    ? getVerificationStatus(farm.wtxFarmStatus, farm.verificationStatus)
    : VerificationStatus.NOT_APPLIED;

  const isRenewal =
    verificationStatus === VerificationStatus.APPROVED ||
    verificationStatus === VerificationStatus.EXPIRED;
  const verificationType = isRenewal ? VerificationType.RENEW : VerificationType.APPLY;

  useEffect(() => {
    if (farmError) {
      toast.error('Failed to load farm details');
      router.push('/app/profile');
    }
  }, [farmError, router]);

  const handleFileChange = (
    field: keyof FarmVerificationFormData,
    value: UploadedFile | UploadedFile[] | null
  ) => {
    setFormData((prev) => {
      const newData = { ...prev };
      // Type-safe assignment based on field type
      if (field === 'ownershipProof' || field === 'farmVideo') {
        const singleValue = Array.isArray(value) ? (value[0] || null) : value;
        if (field === 'ownershipProof') {
          newData.ownershipProof = singleValue;
        } else if (field === 'farmVideo') {
          newData.farmVideo = singleValue;
        }
      } else if (field === 'complianceCertificates' || field === 'farmPhotos') {
        const arrayValue = Array.isArray(value) ? value : (value ? [value] : []);
        if (field === 'complianceCertificates') {
          newData.complianceCertificates = arrayValue;
        } else if (field === 'farmPhotos') {
          newData.farmPhotos = arrayValue;
        }
      }
      return newData;
    });
  };

  const handleConsentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      consent: e.target.checked,
    }));
  };

  // Mandatory fields: ownership proof, at least 3 farm photos and consent.
  // Drives both the enabled state and the active styling of the submit button.
  const isFormComplete =
    Boolean(formData.ownershipProof) &&
    formData.farmPhotos.length >= 3 &&
    formData.consent;

  const validateForm = (): boolean => {
    if (!formData.ownershipProof) {
      toast.error('Please upload ownership/control proof');
      return false;
    }

    if (formData.farmPhotos.length < 3) {
      toast.error('Please upload at least 3 farm photos');
      return false;
    }

    if (!formData.consent) {
      toast.error('Please provide consent to proceed');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading('Submitting application...');

    try {
      // Map form data to API structure
      const variables = sanitizeFarmVerificationVariables({
        farmId,
        applicationInput: {
          ownerShipProof: formData.ownershipProof,
          complianceCertificate: formData.complianceCertificates,
          otherDocuments: formData.farmPhotos,
          farmVideo: formData.farmVideo,
        },
      });

      const { data } = await applyForVerification({
        variables,
      });

      const response = data?.applyForFarmVerification;

      if (response?.success) {
        toast.success(response.message || 'Application submitted successfully!', {
          id: toastId,
        });
        router.push('/app/profile');
      } else {
        toast.error(response?.message || 'Failed to submit application', {
          id: toastId,
        });
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error(error?.message || 'An error occurred while submitting', {
        id: toastId,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const ownershipProofConfig: FileUploadConfig = {
    label: isRenewal ? 'Updated Ownership/Control Proof' : 'Ownership/Control Proof',
    description: 'Land deed, lease agreement, or ownership certificate',
    required: true,
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
    maxSizeMB: 5,
    maxFiles: 1,
    multiple: false,
  };

  const complianceCertificatesConfig: FileUploadConfig = {
    label: isRenewal
      ? 'Updated Compliance Certificates'
      : 'Compliance Certificates',
    description: 'Organic certifications, safety compliance, etc.',
    required: false,
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
    maxSizeMB: 5,
    maxFiles: 5,
    multiple: true,
  };

  const farmPhotosConfig: FileUploadConfig = {
    label: isRenewal ? 'Recent Farm Photos' : 'Recent Farm Photos',
    description: 'Minimum 3 photos, JPG, PNG (Max 5MB each)',
    required: true,
    accept: '.jpg,.jpeg,.png',
    maxSizeMB: 5,
    maxFiles: 10,
    multiple: true,
  };

  const farmVideoConfig: FileUploadConfig = {
    label: isRenewal ? 'Updated Farm Video' : 'Farm Video',
    description: 'MP4, MOV (Max 50MB)',
    required: false,
    accept: '.mp4,.mov',
    maxSizeMB: 50,
    maxFiles: 1,
    multiple: false,
  };

  if (farmLoading) {
    return (
      <div className={styles.pageContainer}>
        <Spinner show={true} />
      </div>
    );
  }

  if (!farm) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.errorContainer}>
          <p>Farm not found</p>
          <button
            type="button"
            onClick={() => router.push('/app/profile')}
            className="btn btn-dark btn-sm me-2 d-flex align-items-center"
          >
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <PageHeader
        title="Farm Verification"
        onBack={() => router.back()}
      />

      <div className={styles.content}>
        <div className={styles.introText}>
          {isRenewal ? (
            <p>
              Renew your WTX Approved Farm badge verification. Please update your
              documents and photos to maintain your verified status.
            </p>
          ) : (
            <p>
              Submit your farm for WTX Approved Farm badge verification. This badge
              will be displayed on your products and profile.
            </p>
          )}
        </div>

        <FarmInfoCard
          farm={farm}
          verificationStatus={verificationStatus}
          isRenewal={isRenewal}
        />

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            {isRenewal ? 'Updated Documentation Required' : 'Required Documentation'}
          </h2>

          <FileUploadSection
            config={ownershipProofConfig}
            files={formData.ownershipProof ? [formData.ownershipProof] : []}
            onFilesChange={(files) => handleFileChange('ownershipProof', files)}
          />

          <FileUploadSection
            config={complianceCertificatesConfig}
            files={formData.complianceCertificates}
            onFilesChange={(files) => handleFileChange('complianceCertificates', files)}
          />
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            {isRenewal ? 'Updated Farm Photos & Video' : 'Farm Photos & Video'}
          </h2>

          <FileUploadSection
            config={farmPhotosConfig}
            files={formData.farmPhotos}
            onFilesChange={(files) => handleFileChange('farmPhotos', files)}
          />

          <FileUploadSection
            config={farmVideoConfig}
            files={formData.farmVideo ? [formData.farmVideo] : []}
            onFilesChange={(files) => handleFileChange('farmVideo', files)}
          />
        </div>

        <div className={styles.consentSection}>
          <label className={styles.consentLabel}>
            <input
              type="checkbox"
              checked={formData.consent}
              onChange={handleConsentChange}
              className={styles.consentCheckbox}
            />
            <span>
              I consent to WTX reviewing my{' '}
              {isRenewal ? 'updated ' : ''}farm information, documentation, and media
              for {isRenewal ? 'renewal ' : ''}verification. I confirm that all
              information provided is {isRenewal ? 'current, ' : ''}accurate and
              up-to-date.
            </span>
          </label>
        </div>

        <ReviewProcessInfo />

        <div className={styles.actionButtons}>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || !isFormComplete}
            className={clsx(styles.submitButton, {
              [styles.submitButtonActive]: isFormComplete,
              [styles.submitButtonDisabled]: isSubmitting || !isFormComplete,
            })}
          >
            {isSubmitting ? <ButtonSpinner /> : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FarmVerificationPage;

