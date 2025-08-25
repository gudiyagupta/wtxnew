import {
  CLAIM_ICON,
  GLOBAL_SEARCH,
  GROUP_ICON,
  NOTE_ICON,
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
        "With World TradeX Logistics, track your shipments in real-time and enjoy our On-Time Delivery Guarantee—get compensated if delivery deadlines aren't met.",
    },
  ];

  // data - on time delivery guarantee
  const deliveryGuaranteeData = [
    {
      iconSrc: GROUP_ICON,
      title: 'Optimized Inventory Management',
      description:
        'Plan your stock efficiently, knowing your orders will be delivered as promised.',
    },
    {
      iconSrc: CLAIM_ICON,
      title: 'Claiming Process',
      description:
        'World TradeX directly reviews your claim, saving you time and effort in resolving disputes.',
    },
  ];

  // data - World TradeX Logistics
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
  const howShippingWorks = {
    title: 'How It Works',
    steps: [
      {
        // iconSrc: PRICING,
        number: '01',
        title: 'Find Products',
        description: 'Find the best product as your requirement',
      },
      {
        // iconSrc: PRICING,
        number: '02',
        title: 'Pay Securely on World TradeX',
        description:
          'Either select "Buy Now" for ready-to-ship items or negotiate custom orders.',
      },
      {
        // iconSrc: PRICING,
        number: '03',
        title: ' Make a Claim for Late Deliveries',
        description:
          'If your order isn’t delivered by the agreed date, contact us to submit a claim.',
      },
    ],
  };

  const shippingSolutionData = {
    title: 'Explore Shipping Solutions',
    type: 'shipping',
    helpCards: [
      // {
      //   iconSrc:
      //     'https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/66ba6ae1e30065a1c64f8b12ae5466fdf9dde1ca?placeholderIfAbsent=true',
      //   title: 'Terms & Conditions',
      //   linkText: 'Read More',
      // },
      // {
      //   iconSrc: NOTE_ICON.src,
      //   title: 'Trade Assurance guide',
      //   linkText: 'Download',
      // },
      {
        iconSrc:
          'https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/54a4789e9204e619d6530916d47954bc868fc683?placeholderIfAbsent=true',
        title: 'Customer Service',
        linkText: 'Get Assistance',
        redirection: '/app/disputes',
      },
      {
        iconSrc:
          'https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/a7d8632cb2ad1b57fcd84d0ae338076f38060b50?placeholderIfAbsent=true',
        title: 'Video Tutorials',
        linkText: 'Learn How to Order',
        redirection: '/app/training',
      },
    ],
  };

  return {
    coverageData,
    deliveryGuaranteeData,
    logisticsData,
    howShippingWorks,
    shippingSolutionData,
  };
};

export default useLearnMore;
