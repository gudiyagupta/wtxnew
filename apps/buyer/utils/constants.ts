import { DEFAULT_FILE_ICON, DOC_ICON, PDF_ICON, PPT_ICON, TXT_ICON, XLS_ICON } from "../assets";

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
// onboarding market list
export const markets = [
  'North America',
  'South America',
  'Western Europe',
  'Eastern Europe',
  'Asia',
  'Southeast Asia',
  'Pacific Asia',
  'Middle East',
  'Africa',
];

export const FILE_ICONS: Record<string, string> = {
  pdf: PDF_ICON,
  doc: DOC_ICON,
  docx: DOC_ICON,
  xls: XLS_ICON,
  xlsx: XLS_ICON,
  ppt: PPT_ICON,
  pptx: PPT_ICON,
  txt: TXT_ICON,
  default: DEFAULT_FILE_ICON,
};
