import Image from 'next/image';
import kycStartIllustration from '../../../assets/auth/kycstart.png';

interface KycStartModalProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onStart: () => void | Promise<void>;
}

export default function KycStartModal({
  open,
  loading = false,
  onClose,
  onStart,
}: KycStartModalProps) {
  if (!open) {
    return null;
  }

  const handleStart = async () => {
    await onStart();
  };

  return (
    <div className="kyc-modal-backdrop" role="dialog" aria-modal="true">
      <div className="kyc-modal-card position-relative">
        <button
          type="button"
          className="kyc-close-btn"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <h3 className="kyc-modal-title mb-3">KYC Verification</h3>
        <p className="kyc-modal-subtitle mb-4">
          KYC verification is required to activate your profile.
        </p>
        <div className="kyc-modal-illustration mb-4">
          <Image
            src={kycStartIllustration}
            alt="KYC verification illustration"
            fill
            sizes="240px"
            priority
          />
        </div>
        <button
          type="button"
          className="kyc-start-btn"
          onClick={handleStart}
          disabled={loading}
        >
          {loading ? 'Starting...' : 'Start'}
        </button>
      </div>
    </div>
  );
}

