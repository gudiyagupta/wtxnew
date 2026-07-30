'use client';

import { useRouter } from 'next/navigation';

const OnboardingWarning = () => {
  const router = useRouter();

  return (
    <div className="align-items-center bg-light-danger border-0 d-flex justify-content-between mb-2 p-4 rounded" style={{ marginTop: '16px' }}>
      <div>
        <h5 className="fw-bold mb-1 text-danger">Onboarding Incomplete</h5>
        <p className="mb-0 small text-muted">
        You must complete your PPD Onboarding to access WTX platform features.
        </p>
      </div>
      <button
        className="border-0 p-2 rounded text-light"
        style={{ backgroundColor: '#1a2b4a', whiteSpace: 'nowrap', marginLeft: '16px' }}
        onClick={() => {
          router.push('/onboarding');
        }}
      >
        Complete Onboarding
      </button>
    </div>
  );
};

export default OnboardingWarning;