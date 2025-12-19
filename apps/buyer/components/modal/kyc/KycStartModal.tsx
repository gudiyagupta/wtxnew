import Image from 'next/image';
import kycStartIllustration from '../../../assets/kyc-symbol.jpg';
import { GetVerificationStatus } from 'apps/buyer/utils/functions';

interface KycStartModalProps {
  open: boolean;
  loading?: boolean;
  businessType?: string | null;
  onClose: () => void;
  onStart: () => void | Promise<void>;
}

export default function KycStartModal({
  open,
  loading = false,
  businessType,
  onClose,
  onStart,
}: KycStartModalProps) {
  if (!open) {
    return null;
  }

  const verificationType = GetVerificationStatus(businessType);

  const handleStart = async () => {
    await onStart();
  };

  return (
    <div className="kyc-modal-backdrop" role="dialog" aria-modal="true" id="exampleModalCenter" style={{ background: ' #00000080' }}>
      <div className="kyc-modal-card position-relative">
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            marginBottom: '8px',
            padding: '6px',
            borderBottom: '1px solid #E6E6E8',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Go back"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              border: 'none',
              background: 'none',
              padding: 0,
              cursor: 'pointer',
              color: '#1f2933',
              flexShrink: 0,
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M19 12H5M5 12L12 19M5 12L12 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <h3
            style={{
              flex: 1,
              textAlign: 'center',
              fontSize: '18px',
              fontWeight: 600,
              color: '#1f2933',
              margin: 0,
            }}
          >
            {verificationType} Verification
          </h3>
          <div style={{ width: '36px', flexShrink: 0 }}></div>
        </div>
        <div className='p-4 mt-10'>
        <div className="kyc-modal-illustration mb-4">
          <Image
            src={kycStartIllustration}
            alt={`${verificationType} verification illustration`}
            fill
            sizes="240px"
            priority
          />
        </div>
        <p className="kyc-modal-subtitle mb-10">
          {verificationType} verification is required to activate your profile.
        </p>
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
    </div>
  );
}

