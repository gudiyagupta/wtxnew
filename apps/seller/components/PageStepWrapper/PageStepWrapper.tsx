// custom
import { BACK_ARROW_ICON } from 'apps/seller/assets';

interface PageStepWrapperProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onBack?: () => void;
  onSkip: () => void;
  onComplete?: () => void;
  children: React.ReactNode;
}

const PageStepWrapper: React.FC<PageStepWrapperProps> = ({
  currentStep,
  totalSteps,
  onNext,
  onBack,
  onSkip,
  onComplete,
  children,
}) => {
  // progressbar percent
  const percentage = Math.round((currentStep / totalSteps) * 100);
  // page
  const isFirst = currentStep === 1;
  const isLast = currentStep === totalSteps;
  return (
    <>
      <div className="container my-4">
        <div className="card shadow-sm p-4">
          <div className="mb-3 text-center">
            <h2 className="fw-bold">Seller Onboarding</h2>
            <p>
              Step {currentStep}/{totalSteps}
            </p>
            {/* progressbar steps & percent */}
            <div className="d-flex justify-content-between text-muted">
              <p>
                Step {currentStep} of {totalSteps}
              </p>
              <p>
                {percentage}% Complete ({currentStep} of {totalSteps} steps
                completed)
              </p>
            </div>
            {/* progressbar */}
            <div className="progress" style={{ height: '8px' }}>
              <div
                className="progress-bar bg-dark"
                role="progressbar"
                style={{ width: `${percentage}%` }}
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
              ></div>
            </div>
          </div>

          {/* content */}
          <div className="my-4">{children}</div>

          <div className="d-flex justify-content-between">
            {/* back button */}
            {!isFirst && (
              <button
                className="border-0 btn-light rounded-2 px-5 p-2 d-flex"
                onClick={onBack}
              >
                <img
                  src={BACK_ARROW_ICON?.src}
                  alt="Back"
                  className="me-2 h25px"
                />
                Back
              </button>
            )}
            {/* skip & next button */}
            <div className={`${!isFirst ? 'ms-3' : ''} d-flex gap-3 w-100`}>
              {!isLast ? (
                <>
                  <button
                    className="bg-dark flex-grow-1 p-2 rounded-2 text-white"
                    onClick={onNext}
                  >
                    Next
                  </button>
                  <button
                    className="border-0 btn-light rounded-2 p-2 flex-grow-1"
                    onClick={onSkip}
                  >
                    Skip & Go Next
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="bg-dark flex-grow-1 p-2 rounded-2 text-white"
                    onClick={onComplete}
                  >
                    Complete
                  </button>
                  <button
                    className="border-0 btn-light rounded-2 p-2 flex-grow-1"
                    onClick={onSkip}
                  >
                    Skip & Complete Later
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PageStepWrapper;
