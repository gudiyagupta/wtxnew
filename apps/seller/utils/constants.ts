import {
  DEFAULT_FILE_ICON,
  DOC_ICON,
  PDF_ICON,
  PPT_ICON,
  TXT_ICON,
  XLS_ICON,
} from '../assets';
import { UNIT_OPTIONS } from '@wtx/helper';

export const weightDropdownOption = [
  { label: 'KG', value: 'kg' },
  { label: 'LBS', value: 'lbs' },
];

// Sample unit must be a valid UnitTypeEnum value. Reuse the canonical option
// list (same as the main product unit dropdown) instead of the old lowercase
// values ('tons', 'kilograms', …) which the backend enum rejects.
export const unitsDropdownOption = UNIT_OPTIONS;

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
