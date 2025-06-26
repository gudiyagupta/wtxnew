'use client';
// third party
import { useState } from 'react';
import { useMutation } from '@apollo/client';
// api
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';

const useOnboarding = () => {
  const [skipStep, setSkipStep] = useState<boolean>(false);

  // api - step vise onboarding
  const [stepWiseOnboardingAction, { loading: stepWiseOnboardingLoading }] =
    useMutation(STEP_WISE_ONBOARDING_ACTION);
  return {
    stepWiseOnboardingAction,
    stepWiseOnboardingLoading,
    skipStep,
    setSkipStep,
  };
};

export default useOnboarding;
