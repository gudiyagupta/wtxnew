'use client'
import { PageStepWrapper } from 'apps/seller/components';
import { useState } from 'react';

const OnboardingPage = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;
  return <>
  <PageStepWrapper
      currentStep={step}
      totalSteps={totalSteps}
      onNext={() => setStep((prev) => prev + 1)}
      onBack={() => setStep((prev) => prev - 1)}
      onSkip={() => setStep((prev) => Math.min(prev + 1, totalSteps))}
      onComplete={() => alert('Onboarding Completed')}
    >

    <div className='p-10'>OnboardingPage</div>
    </PageStepWrapper>
  </>
  
};

export default OnboardingPage;
