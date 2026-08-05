'use client';
// third party
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
// custom
import { PageStepWrapper } from 'apps/seller/components';
import StepOneOnboarding from './StepOneOnboarding';
import StepTwoOnboarding from './StepTwoOnboarding';
import StepThreeOnboarding from './StepThreeOnboarding';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
// api
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { GET_CONSENT } from 'apps/seller/graphql/mutation/auth';
import SsoProfileModal from 'apps/seller/components/integrityTracker/ssoProfileModal';
import Cookies from 'js-cookie';

const OnboardingPage = () => {
  const [step, setStep] = useState(1);
  const [completedCount, setCompletedCount] = useState(0);
  const totalSteps = 3;
  const goToStep = (step: number) => setStep(step);
  const [showAutofillPopup, setShowAutofillPopup] = useState(false);
  const [stepData, setStepData] = useState<any>({}); // Store step data manually

  const [currentSeller, setCurrentSeller] = useState<any>(null);
  const hasHydratedCompletedCount = useRef(false);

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
  const { data: UserConsnet } = useQuery(GET_CONSENT, {
    variables: {},
  });
  const ConsentData = UserConsnet?.getConsent?.data;

  const userDetails = SellerDetail?.getSellerDetailsById?.data;

  useEffect(() => {
    const getToken = Cookies.get('userId');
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
      setStepData({
        step1Data: userDetails?.step1Data,
        step2Data: userDetails?.step2Data,
        step3Data: userDetails?.step3Data,
      });
    }
  }, [userDetails]);

  useEffect(() => {
    if (userDetails && !hasHydratedCompletedCount.current) {
      const initiallyCompleted = [
        userDetails?.step1Completed,
        userDetails?.step2Completed,
        userDetails?.step3Completed,
      ].filter(Boolean).length;
      setCompletedCount(initiallyCompleted);
      hasHydratedCompletedCount.current = true;
    }
  }, [userDetails]);

  useEffect(() => {
    if (ConsentData && Object.keys(ConsentData).length > 0) {
      setShowAutofillPopup(true);
    }
  }, [ConsentData]);
  
  const handleAutofillYes = () => {
    setStepData({
      step1Data: ConsentData?.step1Data,
      step2Data: ConsentData?.step2Data,
      step3Data: ConsentData?.step3Data,
    });
    setShowAutofillPopup(false);
  };

  const handleAutofillNo = () => {
    setShowAutofillPopup(false);
  };

  const handleStepComplete = (completedStep: number) => {
    setCompletedCount((prev) => Math.max(prev, completedStep));
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
            <StepOneOnboarding
              currentStep={step}
              handleStepChange={goToStep}
              onStepComplete={handleStepComplete}
              isStepCompleted={userDetails?.step1Completed}
              stepData={stepData?.step1Data}
              refetchUserDetail={refetchUserDetail}
            />
          );
      case 2:
        return (
            <StepTwoOnboarding
              currentStep={step}
              handleStepChange={goToStep}
              onStepComplete={handleStepComplete}
              isStepCompleted={userDetails?.step2Completed}
              stepData={stepData?.step2Data}
              refetchUserDetail={refetchUserDetail}
              userDetails={userDetails}
            />
          );
      case 3:
        return (
            <StepThreeOnboarding
              currentStep={step}
              handleStepChange={goToStep}
              onStepComplete={handleStepComplete}
              isStepCompleted={userDetails?.step3Completed}
              stepData={stepData?.step3Data}
              refetchUserDetail={refetchUserDetail}
            />
        );
      default:
        return null;
    }
  };

  const sellerName =
    userDetails?.fullName || userDetails?.businessName || userDetails?.legalRepresentation?.fullName;

  return (
    <>
      {/* Onboarding is the landing page of every signup / social / OTP login,
          i.e. the first authenticated screen those flows reach, so the device is
          registered here on mount as well. The call de-duplicates itself against
          the one the auth screen already made for this session. */}
      <FcmTokenComp />

      <PageStepWrapper
        currentStep={step}
        totalSteps={totalSteps}
        completedCount={completedCount}
        onBack={step > 1 ? () => goToStep(step - 1) : undefined}
        sellerName={sellerName}
      >
        {renderStep()}
      </PageStepWrapper>
      {showAutofillPopup && (
        <SsoProfileModal
          handleAutofill={handleAutofillYes}
          onClose={handleAutofillNo}
        />
      )}
    </>
  );
};

export default OnboardingPage;
