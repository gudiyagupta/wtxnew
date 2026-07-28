import React from 'react';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { handleRequestKyc } from 'apps/seller/utils/functions';
import { useMutation } from '@apollo/client';
import { REQUEST_KYC } from 'apps/seller/graphql/mutation/shufti-pro';
import kycIllustration from 'apps/seller/assets/auth/kycstart.png';
import styles from '../modal/AlertWarningModal.module.css';

const AddressModal = (props: any) => {
  const [RequestKYC] = useMutation(REQUEST_KYC);
  const { text, onClose } = props;

  const description = 'KYB verification is required to activate your profile.';

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.card}>
        <div className={styles.headerBar}>
          <button
            type="button"
            className={styles.backButton}
            onClick={onClose}
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
          <h3 className={styles.title}>KYB Verification</h3>
        </div>
        <div className={styles.content}>
          <div className={styles.illustration}>
            <div className={styles.illustrationCircle}>
              <Image
                className={styles.illustrationImage}
                src={kycIllustration}
                alt="KYB verification"
                width={140}
                height={140}
              />
            </div>
          </div>
          <p className={styles.subtitle}>{description}</p>
          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => {
                handleRequestKyc(RequestKYC);
                onClose();
              }}
            >
              Start
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
