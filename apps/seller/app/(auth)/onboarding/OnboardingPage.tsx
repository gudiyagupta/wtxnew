'use client';
// third party
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
// custom
import { PageStepWrapper } from 'apps/seller/components';
import StepOneOnboarding from './StepOneOnboarding';
import StepTwoOnboarding from './StepTwoOnboarding';
import StepThreeOnboarding from './StepThreeOnboarding';
import { Spinner } from '@wtx/shared/ui';
// api
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';

const OnboardingPage = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;
  const goToStep = (step: number) => setStep(step);

  const [currentSeller, setCurrentSeller] = useState<any>(null);

  // api call - to get seller details
  const {
    data: SellerDetail,
    loading: sellerDetailLoading,
    refetch: refetchUserDetail,
  } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });

  const userDetails = SellerDetail?.getSellerDetailsById?.data;

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setCurrentSeller(getToken);
    }
  }, []);

  useEffect(() => {
    if (userDetails) {
      if (!userDetails?.step1Completed) {
        setStep(1);
      } else if (!userDetails?.step2Completed) {
        setStep(2);
      } else if (!userDetails?.step3Completed) {
        setStep(3);
      }
    }
  }, [userDetails]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <StepOneOnboarding
            currentStep={step}
            handleStepChange={goToStep}
            isStepCompleted={userDetails?.step1Completed}
            stepData={userDetails?.step1Data}
            refetchUserDetail={refetchUserDetail}
          />
        );
      case 2:
        return (
          <StepTwoOnboarding
            currentStep={step}
            handleStepChange={goToStep}
            isStepCompleted={userDetails?.step2Completed}
            stepData={userDetails?.step2Data}
            refetchUserDetail={refetchUserDetail}
          />
        );
      case 3:
        return (
          <StepThreeOnboarding
            currentStep={step}
            handleStepChange={goToStep}
            isStepCompleted={userDetails?.step3Completed}
            stepData={userDetails?.step3Data}
            refetchUserDetail={refetchUserDetail}
          />
        );
      default:
        return null;
    }
  };
  return (
    <>
      {/* <Spinner show={sellerDetailLoading}> */}
      <PageStepWrapper currentStep={step} totalSteps={totalSteps}>
        {renderStep()}
      </PageStepWrapper>
      {/* </Spinner> */}
    </>
  );
};

export default OnboardingPage;
