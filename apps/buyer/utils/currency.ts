import Cookies from 'js-cookie';
import { useCurrency } from '../hooks/currencycontext';

const CURRENCY_KEY = 'currency';
const RATE_KEY = 'conversionRate';
const FREE_CURRENCY_API_URL =
  'https://api.freecurrencyapi.com/v1/latest?apikey=fca_live_E7gof20wnY5Jw6rnOYMIcGBMG8q09nEWJQuDtrkt';
const EXCHANGE_RATE_API_URL = `${process.env.NEXT_PUBLIC_HELP_ROUTE_URL}/api/exchange-rate/convert`;

// Cache keys for localStorage — one entry per calendar day
const CACHE_PREFIX = 'wtx_currency_cache_';

const getTodayKey = (suffix: string) => {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  return `${CACHE_PREFIX}${suffix}_${today}`;
};

const readCache = <T>(suffix: string): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getTodayKey(suffix));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeCache = (suffix: string, value: unknown): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getTodayKey(suffix), JSON.stringify(value));
  } catch {
    // localStorage may be unavailable (private browsing quota, etc.)
  }
};

const getCurrencyApiUrl = (params?: Record<string, string>): string => {
  const searchParams = new URLSearchParams(params);
  return searchParams.toString()
    ? `${FREE_CURRENCY_API_URL}&${searchParams.toString()}`
    : FREE_CURRENCY_API_URL;
};

// Hardcoded currency symbols commented out — symbols are now derived from the API response
// export const currencySymbols: Record<string, string> = {
//   USD: '$',
//   INR: '₹',
//   EUR: '€',
//   GBP: '£',
//   AED: 'د.إ',
//   JPY: '¥',
//   CAD: 'C$',
//   AUD: 'A$',
//   SGD: 'S$',
// };

// Runtime currency symbol map populated from API data
export const currencySymbols: Record<string, string> = {};

const getDisplayNameFormatter = () => {
  if (typeof Intl === 'undefined' || typeof Intl.DisplayNames !== 'function') {
    return null;
  }

  return new Intl.DisplayNames(['en'], { type: 'currency' });
};

// Hardcoded local fallback commented out — currency list is fully handled by the API
// const getLocalCurrencyFallback = (): Record<string, string> => {
//   const formatter = getDisplayNameFormatter();
//   const intlWithSupportedValues = Intl as typeof Intl & {
//     supportedValuesOf?: (key: string) => string[];
//   };
//
//   const supportedCodes =
//     typeof intlWithSupportedValues.supportedValuesOf === 'function'
//       ? intlWithSupportedValues.supportedValuesOf('currency')
//       : [];
//
//   const codes =
//     supportedCodes.length > 0 ? supportedCodes : Object.keys(currencySymbols);
//
//   return codes.reduce(
//     (acc, code) => {
//       const normalizedCode = code.toUpperCase();
//       acc[normalizedCode] = formatter?.of(normalizedCode) || normalizedCode;
//       return acc;
//     },
//     {} as Record<string, string>
//   );
// };

// const FALLBACK_CURRENCIES = getLocalCurrencyFallback();

const fetchJson = async (url: string) => {
  let response: Response;

  try {
    response = await fetch(url);
  } catch (networkErr) {
    throw new Error('Network error: unable to reach the currency API. Please check your connection.');
  }

  if (!response.ok) {
    let message = `Currency API request failed (HTTP ${response.status})`;

    try {
      const errorData = await response.json();
      if (errorData?.message) {
        message = errorData.message;
      }
    } catch {
      // Keep the default message when the response is not JSON.
    }

    if (response.status === 429) {
      throw new Error(`Rate limit exceeded: ${message}`);
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error(`API authentication failed: ${message}`);
    }

    throw new Error(message);
  }

  return response.json();
};

export const getCurrency = (): string => {
  if (typeof window === 'undefined') return 'USD';
  return Cookies.get(CURRENCY_KEY) || 'USD';
};

export const getConversionRate = (): number => {
  if (typeof window === 'undefined') return 1;
  const rate = Cookies.get(RATE_KEY);
  return rate ? parseFloat(rate) : 1;
};

export const fetchConversionRate = async (
  currency: string
): Promise<number> => {
  if (currency === 'USD') {
    Cookies.set(RATE_KEY, '1');
    return 1;
  }

  // Return today's cached rate if available.
  const cached = readCache<number>(`rate_${currency}`);
  if (cached !== null) {
    Cookies.set(RATE_KEY, cached.toString());
    return cached;
  }

  try {
    const data = await fetchJson(
      `${EXCHANGE_RATE_API_URL}?base=USD&target=${currency}&amount=1`
    );
    const rate = data?.data?.rate;

    if (typeof rate === 'number') {
      writeCache(`rate_${currency}`, rate);
      Cookies.set(RATE_KEY, rate.toString());
      return rate;
    }
  } catch (err) {
    console.error('Error fetching conversion rate:', err instanceof Error ? err.message : err);
  }

  return 1;
};

export const setCurrency = async (currency: string): Promise<void> => {
  if (typeof window === 'undefined') return;
  Cookies.set(CURRENCY_KEY, currency);
  await fetchConversionRate(currency);
};

export const fetchCurrencies = async (): Promise<Record<string, string>> => {
  // Return today's cached currency list if available
  const cached = readCache<Record<string, string>>('currencies');
  if (cached !== null) {
    // Repopulate the runtime symbol map from cache so it is ready without an API call
    const currencyNames = getDisplayNameFormatter();
    Object.keys(cached).forEach((code) => {
      if (!currencySymbols[code]) {
        try {
          const formatted = new Intl.NumberFormat('en', {
            style: 'currency',
            currency: code,
            maximumFractionDigits: 0,
          }).format(0);
          const symbol = formatted.replace(/[\d,.\s]/g, '').trim();
          currencySymbols[code] = symbol || code;
        } catch {
          currencySymbols[code] = code;
        }
        if (!cached[code] && currencyNames) {
          cached[code] = currencyNames.of(code) || code;
        }
      }
    });
    return cached;
  }

  try {
    const data = await fetchJson(getCurrencyApiUrl({ base_currency: 'USD' }));
    const rates = data?.data;

    if (!rates || typeof rates !== 'object') {
      throw new Error('Currency list response was empty.');
    }

    const currencyNames = getDisplayNameFormatter();

    const result = Object.keys(rates).reduce(
      (acc, code) => {
        const normalizedCode = code.toUpperCase();
        acc[normalizedCode] =
          currencyNames?.of(normalizedCode) || normalizedCode;

        // Populate the runtime symbol map using Intl.NumberFormat
        if (!currencySymbols[normalizedCode]) {
          try {
            const formatted = new Intl.NumberFormat('en', {
              style: 'currency',
              currency: normalizedCode,
              maximumFractionDigits: 0,
            }).format(0);
            const symbol = formatted.replace(/[\d,.\s]/g, '').trim();
            currencySymbols[normalizedCode] = symbol || normalizedCode;
          } catch {
            currencySymbols[normalizedCode] = normalizedCode;
          }
        }

        return acc;
      },
      {} as Record<string, string>
    );

    writeCache('currencies', result);
    return result;
  } catch (err) {
    console.error('Error fetching currencies:', err instanceof Error ? err.message : err);
    // Return empty object so UI can handle the error state gracefully
    return {};
  }
};

export const convertPriceInstant = (price: number | string): string => {
  const currency = getCurrency();
  const rate = getConversionRate();
  const amount = parseFloat(price as string);
  if (isNaN(amount)) return 'Invalid price';

  const converted = amount * rate;
  const formatted =
    converted % 1 === 0 ? converted.toFixed(0) : converted.toFixed(2);
  const symbol = currencySymbols[currency] || currency;

  return `${symbol}${formatted}`;
};

export function useConvertedPrice() {
  const { currency, rate } = useCurrency();

  const convertPrice = (price: number | string): string => {
    const amount = parseFloat(price as string);
    if (isNaN(amount)) return 'Invalid price';

    const converted = amount * rate;
    const formatted =
      converted % 1 === 0 ? converted.toFixed(0) : converted.toFixed(2);

    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${formatted}`;
  };

  return { convertPrice, currency, rate };
}
