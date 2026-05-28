const OnboardingWarning = () => {
  return (
    <div className="align-items-center bg-light-danger border-0 d-flex justify-content-between mb-2 p-4 rounded" style={{ marginTop: '16px' }}>
      <div>
        <h5 className="fw-bold mb-1 text-danger">Onboarding Incomplete</h5>
        <p className="mb-0 small text-muted">
          You must complete your Seller Onboarding and KYB to access product listing and other WTX platform features.
        </p>
      </div>
      <button
        className="border-0 p-2 rounded text-light"
        style={{ backgroundColor: '#1a2b4a', whiteSpace: 'nowrap', marginLeft: '16px' }}
        onClick={() => {
          window.location.href = '/onboarding';
        }}
      >
        Complete Onboarding
      </button>
    </div>
  );
};

export default OnboardingWarning;
