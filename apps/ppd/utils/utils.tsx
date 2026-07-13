import { signOut } from 'firebase/auth';
import moment from 'moment';
import { auth } from '../firebase';
import toast from 'react-hot-toast';
import { AI_QUERY_RESPONSE_REGEX } from '../constants/regex';
import { trackMixpanelEvent } from './mixPanel';
import { PPD_AUTH_KYB_VERIFICATION } from '../constants/mix_panel_constant';

export const isValidImageFileUploaded = (file: any, type: string) => {
  let validExtensions;
  const img = [
    'png',
    'jpeg',
    'jpg',
    'heif',
    'PNG',
    'JPEG',
    'JPG',
    'HEIF',
    'WebP',
    'APNG',
    'AVIF',
  ];
  const video = [
    'webm',
    'mp4',
    'mkv',
    'flv',
    'vob',
    'ogv',
    'ogg',
    'drc',
    'gif',
    'wmv',
    'm4p',
    'm4v',
    'mpeg',
    'avi',
  ];
  const docs = ['pdf', 'PDF'];

  if (type === '1') {
    validExtensions = img;
  } else if (type === '2') {
    validExtensions = img.concat(video);
  } else if (type === '3') {
    validExtensions = img.concat(video, docs);
  } else if (type === '4') {
    validExtensions = docs;
  } else {
    validExtensions = video;
  }

  const fileExtension = file.type.split('/')[1];
  return validExtensions.includes(fileExtension);
};

export const formatDate = (dateValue: any, format?: any) => {
  const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
  return dateValue ? moment.utc(dateValue).format(dateFormat) : 'N/A';
};

// Same as formatDate but converts the stored UTC value to the user's device
// time zone before formatting. Use this for timestamps that should reflect the
// viewer's local time (e.g. chat message times).
export const formatLocalDate = (dateValue: any, format?: any) => {
  const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
  return dateValue ? moment.utc(dateValue).local().format(dateFormat) : 'N/A';
};
export const selectColor = (theme: any) => ({
  ...theme,
  colors: {
    ...theme.colors,
    primary25: '#ececec',
    primary: 'black',
  },
});

// function to map product attributes
export const getProductAttribute = (attr: string) => {
  const attributes: any = {
    brand: 'Brand',
    cultivationType: 'Cultivation Type',
    customAttributes: 'Custom Attributes',
    expiryDate: 'Expiry Date',
    hsnCode: 'HSN Code',
    manufacturerDate: 'Manufacturer Date',
    packing: 'Packing',
    placeOfOrigin: 'Place Of Origin',
    shelfLife: 'Shelf Life (Days)',
    productType: 'Product Type',
    sku: 'SKU',
    variety: 'Variety',
    storageTypeId: 'Storage Type',
    value: 'Value',
  };
  return attributes[attr];
};

export const validateDate = (date: any) => {
  const sevenDaysFromToday = moment().add(7, 'days'); // Calculate 7 days from today
  // Check if the selected date is within 7 days from today
  if (moment(date).isAfter(sevenDaysFromToday)) {
    return false;
  } else {
    return true;
  }
};

export const handleRequestKyc = async (kycHandler: any) => {
  try {
    const { data } = await kycHandler();
    trackMixpanelEvent(PPD_AUTH_KYB_VERIFICATION, {
      status: data?.requestKYC?.success,
    });
    if (data?.requestKYC?.success) {
      window.open(data?.requestKYC?.data?.kyc?.verification_url, '_blank');
    } else {
      toast.error(data?.requestKYC?.message);
    }
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || 'An error occurred.');
  }
};
// Handle KYC Status
export const getKycStatus = (kyc: { status?: string } | null): boolean => {
  if (!kyc || !kyc.status) return true; // Handle null kyc or null status.
  const invalidStatuses = [
    'request.pending',
    'request.timeout',
    'verification.expired',
    'verification.declined',
    'verification.cancelled',
  ];

  return invalidStatuses.includes(kyc.status);
};
export const KycStatus = (status: string): string => {
  if (status === 'request.pending') {
    return 'Not Verified';
  } else if (status === 'verification.cancelled') {
    return 'Verification Cancelled';
  } else if (status === 'verification.expired') {
    return 'Verification Expired'; // Handle other cases if needed
  } else if (status === 'verification.accepted') {
    return 'Verified'; // Handle other cases if needed
  } else if (status === 'verification.pending') {
    return 'Verification Pending';
  } else {
    return 'Not Verified';
  }
};
// capitalize string
export const capitalizeString = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// format summary

export const formatSummary = (text: string) => {
  if (!text) return null;

  const lines = text
    .split('\n')
    .map((l) => l.replace(/^-+\s*/, '').trim())
    .filter(Boolean);

  const elements: React.ReactNode[] = [];

  const renderLineWithLinks = (line: string, lineIndex: number) => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    // Match both Markdown-style links and plain URLs or domains
    const regex = AI_QUERY_RESPONSE_REGEX;
    let match;
    while ((match = regex.exec(line)) !== null) {
      const [fullMatch, markdownText, markdownUrl, plainUrl] = match;

      // Push text before the match
      if (match.index > lastIndex) {
        parts.push(line.slice(lastIndex, match.index));
      }

      if (markdownText && markdownUrl) {
        // Markdown link
        parts.push(
          <a
            key={`md-${lineIndex}-${match.index}`}
            href={markdownUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {markdownText}
          </a>
        );
      } else if (plainUrl) {
        let url = plainUrl;
        if (!/^https?:\/\//i.test(url)) {
          url = 'https://' + url;
        }

        parts.push(
          <a
            key={`plain-${lineIndex}-${match.index}`}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {plainUrl}
          </a>
        );
      }

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      parts.push(line.slice(lastIndex));
    }

    return <>{parts.length > 0 ? parts : [line]}</>;
  };

  const fullText = lines.join(' ');
  const stepMatches = fullText.split(/(?=\d+\.\s)/g);

  stepMatches.forEach((segment, index) => {
    const match = segment.match(/^(\d+)\.\s+(.*)/);
    if (match) {
      const stepContent = match[2].trim();
      elements.push(
        <li key={`step-${index}`} className="mb-2">
          {renderLineWithLinks(stepContent, index)}
        </li>
      );
    } else {
      elements.push(
        <div key={`para-${index}`} className="mb-2">
          {renderLineWithLinks(segment, index)}
        </div>
      );
    }
  });

  return <ol className="p-0">{elements}</ol>;
};

// query builder for elastic search
type FilterType = {
  deliveryDate?: string | null;
  customFromDate?: string | null;
  customToDate?: string | null;
};

const getDateRangeFilter = (filter: FilterType, dateField: string) => {
  if (filter?.deliveryDate && filter.deliveryDate !== 'CUSTOM') {
    const { customFromDate, customToDate } = getDateRangeFromDeliveryDate(
      filter.deliveryDate
    );
    if (customFromDate && customToDate) {
      return {
        range: {
          [dateField]: {
            gte: customFromDate,
            lte: customToDate,
          },
        },
      };
    }
  }
  if (
    filter?.deliveryDate === 'CUSTOM' &&
    filter?.customFromDate &&
    filter?.customToDate
  ) {
    return {
      range: {
        [dateField]: {
          gte: filter.customFromDate,
          lte: filter.customToDate,
        },
      },
    };
  }
  return null;
};

export const buildRFQQuery = ({
  tab,
  loginUserID,
  search,
  filter,
  from = 0,
  size = 10,
  sort = 'desc',
}: {
  tab: string;
  loginUserID: string;
  search?: string | null;
  filter?: FilterType;
  from?: number;
  size?: number;
  sort?: 'asc' | 'desc';
}) => {
  const must: any[] = [];
  const must_not: any[] = [];
  const now = new Date();
  const TodayDae = now.toISOString();
  // Tab logic
  if (tab === '0') {
    // Open
    must.push(
      { terms: { status: ['Raised', 'Ongoing_Discussion'] } },
      // { range: { expiryDate: { gte: TodayDae } } } 
    );
    must_not.push({ terms: { quoteSenderIds: [loginUserID] } });
    must_not.push({ terms: { cancelledQuoteSenderIds: [loginUserID] } });
  } else if (tab === '1') {
    // Ongoing
    must.push({ terms: { status: ['Raised', 'Ongoing_Discussion'] } });
    must.push({ terms: { quoteSenderIds: [loginUserID] } });
  } else if (tab === '2') {
    // Accepted
    must.push({ term: { status: 'Accepted' } });
    must.push({ terms: { quoteSenderIds: [loginUserID] } });
  } else if (tab === '3') {
    // Cancelled
    must.push({ terms: { cancelledQuoteSenderIds: [loginUserID] } });
  }

  // Choose date field based on tab
  const dateField = tab === '2' || tab === '3' ? 'updatedAt' : 'createdAt';

  // Search logic (query_string on productName and id)
  if (search && typeof search === 'string' && search.trim() !== '') {
    must.push({
      query_string: {
        query: `*${search}*`,
        fields: ['productName', `${tab === '2' ? 'ppdPoId' : 'id'}`],
        default_operator: 'AND',
      },
    });
  }

  // Filter logic
  const dateFilter = getDateRangeFilter(filter || {}, dateField);
  if (dateFilter) must.push(dateFilter);

  // Build bool query
  const boolQuery: any = {
    must,
    ...(must_not.length > 0 ? { must_not } : {}),
  };

  return {
    from,
    size,
    sort: [{ [dateField]: { order: sort } }],
    query: {
      bool: boolQuery,
    },
  };
};

// date range function
export function getDateRangeFromDeliveryDate(deliveryDate: string | null) {
  if (!deliveryDate) return { customFromDate: null, customToDate: null };

  let startDate = null;
  let endDate = null;

  switch (deliveryDate) {
    case 'TODAY':
      startDate = moment.utc().startOf('day');
      endDate = moment.utc().endOf('day');
      break;
    case 'THIS_WEEK':
      startDate = moment.utc().startOf('isoWeek');
      endDate = moment.utc().endOf('isoWeek');
      break;
    case 'THIS_MONTH':
      startDate = moment.utc().startOf('month');
      endDate = moment.utc().endOf('month');
      break;
    default:
      return { customFromDate: null, customToDate: null };
  }

  return {
    customFromDate: startDate.toISOString(),
    customToDate: endDate.toISOString(),
  };
}
