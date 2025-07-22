export interface StepOnboardingProps {
  currentStep: number;
  handleStepChange: (step: number) => void;
  isStepCompleted: boolean;
  stepData: any;
  refetchUserDetail: () => void;
}
