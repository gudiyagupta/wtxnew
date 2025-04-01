import {
  GLOBAL_SEARCH,
  PRICING,
  SECURE_ICON,
  SHIPPING_ICON,
  TAILORED_SOLUTION,
} from 'apps/buyer/assets';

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

  // data - on time delivery guarantee
  const deliveryGuaranteeData = [
    {
      iconSrc: SECURE_ICON,
      title: 'Optimized Inventory Management',
      description:
        'Plan your stock efficiently, knowing your orders will be delivered as promised.',
    },
    {
      iconSrc: SHIPPING_ICON,
      title: 'Claiming Process',
      description:
        'WorldTradeX directly reviews your claim, saving you time and effort in resolving disputes.',
    },
  ];

  // data - WorldTradeX Logistics
  const logisticsData = [
    {
      iconSrc: TAILORED_SOLUTION,
      title: 'Tailored Solutions',
      description:
        'Select from door-to-door or port-to-port delivery based on your budget and needs.',
    },
    {
      iconSrc: GLOBAL_SEARCH,
      title: 'Global Reach',
      description:
        'We ensure tracked shipping to major agricultural markets worldwide.',
    },
    {
      iconSrc: PRICING,
      title: 'Transparent Pricing',
      description:
        'Compare competitive shipping rates in real time before placing an order.',
    },
  ];

  // shipping - how it works
  const howShippingWorks = [
    {
      iconSrc: PRICING,
      title: 'Find Products',
      description: 'Find the best product as your requirement',
    },
    {
      iconSrc: PRICING,
      title: 'Find Products',
      description: 'Find the best product as your requirement',
    },
    {
      iconSrc: PRICING,
      title: 'Pay Securely on WorldTradeX',
      description:
        'Either select "Buy Now" for ready-to-ship items or negotiate custom orders.',
    },
  ];
  return { coverageData, deliveryGuaranteeData, logisticsData, howShippingWorks };
};

export default useLearnMore;
