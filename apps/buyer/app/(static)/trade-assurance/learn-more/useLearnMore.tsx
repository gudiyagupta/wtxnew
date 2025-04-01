import { SECURE_ICON, SHIPPING_ICON } from 'apps/buyer/assets';

const useLearnMore = () => {
  // data - what is covered
  const coverageData = [
    {
      iconSrc: SECURE_ICON,
      title: 'Secure & Easy Payments',
      description:
        'Every payment is encrypted and processed securely within hours. Pay via trusted methods, including bank transfers, credit cards, and local currency options.',
    },
    {
      iconSrc: SHIPPING_ICON,
      title: 'Reliable Shipping & Logistics',
      description:
        "With WorldTradeX Logistics, track your shipments in real-time and enjoy our On-Time Delivery Guarantee—get compensated if delivery deadlines aren't met.",
    },
  ];

  return { coverageData };
};

export default useLearnMore;
