import {
  STEP1_GREEN_ICON,
  STEP2_GREEN_ICON,
  STEP3_GREEN_ICON,
  STEP4_GREEN_ICON,
  STEP5_GREEN_ICON,
} from 'apps/buyer/assets';

const useGetStarted = () => {
  // What is WorldTradeX?
  // WorldTradeX is a leading global marketplace for agricultural products, connecting buyers and suppliers across the world. With years of experience in B2B agricultural trade, we make sourcing, purchasing, and shipping for businesses of all sizes.
  // 150+ Countries and Regions
  // 30+ Agricultural Industries
  // 4,500+ Product Categories
  // 12 Languages Translated

  // New to Sourcing on WorldTradeX?
  // Find everything you need in one place! Whether you're looking for ready-to-ship produce, bulk grains, organic farming supplies, or customized solutions, WorldTradeX helps you source with confidence.
  // More Stories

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
      step: 'Pay with WorldTradeX secure payment system',
    },
    {
      iconSrc: STEP5_GREEN_ICON,
      step: 'Ship & receive your goods hassle-free',
    },
  ];

  return { getStartedData };
};

export default useGetStarted;
