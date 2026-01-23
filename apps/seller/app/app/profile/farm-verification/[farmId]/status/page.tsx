'use client';

import React from 'react';
import { useQuery } from '@apollo/client';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Spinner, PageHeader } from '@wtx/shared/ui';
import { ApplicationStatusView } from '../../../../../../components/farm-verification/ApplicationStatusView';
import { VerificationStatus } from '../../../../../../components/farm-verification/types';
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

  const verification = verificationData?.getWtxVerificationByFarmId?.data;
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
        title="Verification Application..."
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

