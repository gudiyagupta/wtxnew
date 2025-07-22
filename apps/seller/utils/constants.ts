import {
  DEFAULT_FILE_ICON,
  DOC_ICON,
  PDF_ICON,
  PPT_ICON,
  TXT_ICON,
  XLS_ICON,
} from '../assets';

export const weightDropdownOption = [
  { label: 'KG', value: 'kg' },
  { label: 'LBS', value: 'lbs' },
];

export const unitsDropdownOption = [
  { label: 'Tons', value: 'tons' },
  { label: 'Kilograms', value: 'kilograms' },
  { label: 'Meters', value: 'meters' },
  { label: 'Units', value: 'units' },
  { label: 'Count', value: 'count' },
  { label: 'Liters', value: 'liters' },
  // { label: 'Litres', value: 'litres' },
];

// file icons used to render uploaded media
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
