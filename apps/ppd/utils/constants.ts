import {
  DEFAULT_FILE_ICON,
  DOC_ICON,
  PDF_ICON,
  PPT_ICON,
  TXT_ICON,
  XLS_ICON,
} from '../assets';

export const ORDER_TYPE = {
  GOX: 'gox',
  THIRD_PARTY: 'thirdParty',
} as const;

export const WTX_LOGO_URL = 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png';
export const FEDEX_URL = 'https://www.fedex.com/wtrk/track/?trknbr=';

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
