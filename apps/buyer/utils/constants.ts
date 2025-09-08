export const weightDropdownOption = [
  { label: 'KG', value: 'kg' },
  { label: 'LBS', value: 'lbs' },
];

export const quantityUnitsDropdownOption = [
  { label: 'Tons', value: 'tons' },
  { label: 'Kilograms', value: 'kilograms' },
  { label: 'Meters', value: 'meters' },
  { label: 'Units', value: 'units' },
  { label: 'Liters', value: 'liters' },
];

export const originCriterionOption = [
  { label: 'A', value: 'A' },
  { label: 'B', value: 'B' },
  { label: 'C', value: 'C' },
  { label: 'D', value: 'D' },
]

export const ShowHeaderMenu = (path: string) => {
    const allowedPaths = [
      '/verified-supplier',
      '/why-us',
      '/trade-assurance/shipping',
      '/trade-assurance/learn-more',
      '/safe-and-easy-payments',
      '/get-started',
      '/contact-us',
      '/get-to-know-us',
    ];
    return allowedPaths.includes(path);
  };