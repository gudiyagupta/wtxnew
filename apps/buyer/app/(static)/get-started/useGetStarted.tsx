import {
  STEP1_GREEN_ICON,
  STEP2_GREEN_ICON,
  STEP3_GREEN_ICON,
  STEP4_GREEN_ICON,
  STEP5_GREEN_ICON,
} from 'apps/buyer/assets';

const useGetStarted = () => {


  const getStartedData = [
    {
      iconSrc: STEP1_GREEN_ICON,
      step: 'Find agricultural products & suppliers',
    },
    {
      iconSrc: STEP2_GREEN_ICON,
      step: 'Connect with verified sellers',
    },
    {
      iconSrc: STEP3_GREEN_ICON,
      step: 'Place your order securely',
    },
    {
      iconSrc: STEP4_GREEN_ICON,
      step: 'Pay with World TradeX secure payment system',
    },
    {
      iconSrc: STEP5_GREEN_ICON,
      step: 'Ship & receive your goods hassle-free',
    },
  ];

  return { getStartedData };
};

export default useGetStarted;
