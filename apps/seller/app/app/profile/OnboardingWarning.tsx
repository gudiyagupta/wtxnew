const OnboardingWarning = () => {
  return (
    <>
      <div className="align-items-center bg-light-danger border-0 d-flex justify-content-between mt-10 p-4 mb-4 rounded">
        <div>
          <h5 className="fw-bold mb-1">Onboarding Incomplete</h5>
          <p className="mb-0 small text-muted">
            You must complete your Seller Onboarding and KYB to access product
            listing and other WTX platform features.
          </p>
        </div>
        <button
          className="bg-danger border-0 btn-danger p-2 rounded text-light"
          onClick={() => {
            window.location.href = '/onboarding';
          }}
        >
          Complete Onboarding
        </button>
      </div>
    </>
  );
};

export default OnboardingWarning;
