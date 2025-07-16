'use client'
import { useMutation } from '@apollo/client';
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';

const useProfile = () => {
    // api - step vise onboarding
      const [stepWiseOnboardingAction, { loading: stepWiseOnboardingLoading }] =
        useMutation(STEP_WISE_ONBOARDING_ACTION);
    
  return { stepWiseOnboardingAction, stepWiseOnboardingLoading }
}

export default useProfile