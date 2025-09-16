// custom
import { BACK_ARROW_ICON } from 'apps/seller/assets';

interface PageStepWrapperProps {
  currentStep: number;
  totalSteps: number;
  completedCount?: number | undefined; 
  children: React.ReactNode;
}

const PageStepWrapper: React.FC<PageStepWrapperProps> = ({
  currentStep,
  totalSteps,
  children,
  completedCount
}) => {
  // progressbar percent
  const percentage = Math.round(((completedCount ?? 0) / totalSteps) * 100);

  return (
    <>
      <div className="p-sm-4 p-md-5 p-xl-10">
        <div className="card shadow-sm p-10">
          <div className="mb-3 text-center">
            <h2 className="fw-bold">Seller Onboarding</h2>
            <p>
              Step {currentStep}/{totalSteps}
            </p>
            {/* progressbar steps & percent */}
            <div className="d-flex justify-content-between flex-wrap-reverse text-muted">
              <p>
                Step {currentStep} of {totalSteps}
              </p>
              <p>
                {percentage}% Complete ({completedCount ?? 0} of {totalSteps} steps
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
          <div className="card card-shadow my-8 p-8">{children}</div>
        </div>
      </div>
    </>
  );
};

export default PageStepWrapper;
