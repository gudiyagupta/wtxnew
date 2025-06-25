'use client';
// third party
import { useState } from 'react';
// custom
import { PageStepWrapper } from 'apps/seller/components';
import StepOneOnboarding from './StepOneOnboarding';
import StepTwoOnboarding from './StepTwoOnboarding';
import StepThreeOnboarding from './StepThreeOnboarding';

const OnboardingPage = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;
  const goToStep = (step: number) => setStep(step);

  const renderStep = () => {
    switch (step) {
      case 1:
        return <StepOneOnboarding handleStepChange={goToStep} />;
      case 2:
        return <StepTwoOnboarding handleStepChange={goToStep} />;
      case 3:
        return <StepThreeOnboarding handleStepChange={goToStep} />;
      default:
        return null;
    }
  };
  return (
    <>
      <PageStepWrapper currentStep={step} totalSteps={totalSteps}>
        {renderStep()}
      </PageStepWrapper>
    </>
  );
};

export default OnboardingPage;
