'use client';

import React from 'react';
import { useQuery } from '@apollo/client';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Spinner, PageHeader } from '@wtx/shared/ui';
import { ApplicationStatusView } from '../../../../../../components/farm-verification/ApplicationStatusView';
import {
  VerificationStatus,
  VerificationType,
  WtxVerificationData,
} from '../../../../../../components/farm-verification/types';
import styles from './page.module.css';
import { GET_WTX_VERIFICATION_BY_FARM_ID } from 'apps/seller/graphql/queries/profile';

// Utility function to get verification status
const getVerificationStatus = (
  status: string | null | undefined
): VerificationStatus => {
  if (!status) {
    return VerificationStatus.NOT_APPLIED;
  }
  const upperStatus = status.toUpperCase();
  return Object.values(VerificationStatus).includes(upperStatus as VerificationStatus)
    ? (upperStatus as VerificationStatus)
    : VerificationStatus.NOT_APPLIED;
};

// createdAt comes back as epoch milliseconds in a string (e.g. "1785348735972"),
// so it cannot be handed straight to Date without a numeric conversion.
const toTimestamp = (value?: string | number | null): number => {
  if (value === null || value === undefined || value === '') return 0;
  const numeric = Number(value);
  if (!Number.isNaN(numeric)) return numeric;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
};

// The API returns every verification application recorded for the farm (the
// application history), not just the current one. Pick the most recent
// FarmLevel submission so a fresh application is neither masked by an older
// record nor confused with an AccountLevel one.
const getLatestVerification = (
  data: WtxVerificationData | WtxVerificationData[] | null | undefined
): WtxVerificationData | null => {
  if (!data) return null;
  const records = (Array.isArray(data) ? data : [data]).filter(Boolean);
  const farmLevel = records.filter(
    (record) => record?.verificationType === VerificationType.FARM_LEVEL
  );
  // Fall back to the raw list if the API omits verificationType.
  const candidates = farmLevel.length > 0 ? farmLevel : records;
  if (candidates.length === 0) return null;
  return candidates.reduce((latest, current) =>
    toTimestamp(current?.createdAt) >= toTimestamp(latest?.createdAt)
      ? current
      : latest
  );
};

const FarmVerificationStatusPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const farmId = params?.farmId as string;

  // Fetch verification details
  const {
    loading: verificationLoading,
    data: verificationData,
    error: verificationError,
  } = useQuery(GET_WTX_VERIFICATION_BY_FARM_ID, {
    variables: {
      farmId,
      filter: null,
    },
    skip: !farmId,
    fetchPolicy: 'network-only',
  });

  const verification = getLatestVerification(
    verificationData?.getWtxVerificationByFarmId?.data
  );
  const farmLocation = verificationData?.getWtxVerificationByFarmId?.farmLocation;
  const verificationStatus = verification
    ? getVerificationStatus(verification.status)
    : VerificationStatus.NOT_APPLIED;

  React.useEffect(() => {
    if (verificationError) {
      toast.error('Failed to load verification details');
      router.push('/app/profile');
    }
  }, [verificationError, router]);

  if (verificationLoading) {
    return (
      <div className={styles.pageContainer}>
        <Spinner show={true} />
      </div>
    );
  }

  if (!verification) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.errorContainer}>
          <p>Verification not found</p>
          <button
            type="button"
            onClick={() => router.push('/app/profile')}
            className={styles.backButton}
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
        title="Verification Application"
        onBack={() => router.back()}
      />

      <ApplicationStatusView
        verification={verification}
        farmLocation={farmLocation}
        verificationStatus={verificationStatus}
      />
    </div>
  );
};

export default FarmVerificationStatusPage;

