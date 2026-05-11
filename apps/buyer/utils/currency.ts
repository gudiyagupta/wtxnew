import Cookies from 'js-cookie';
import { useCurrency } from '../hooks/currencycontext';

const CURRENCY_KEY = 'currency';
const RATE_KEY = 'conversionRate';
const FREE_CURRENCY_API_URL =
  'https://api.freecurrencyapi.com/v1/latest?apikey=fca_live_LFluW8RDrfJRpJt1ZRyHdpEziXqKskIWxMYin7wQ';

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

  try {
    const data = await fetchJson(
      getCurrencyApiUrl({
        base_currency: 'USD',
        currencies: currency,
      })
    );
    const rate = data?.data?.[currency];

    if (typeof rate === 'number') {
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
  try {
    const data = await fetchJson(getCurrencyApiUrl({ base_currency: 'USD' }));
    const rates = data?.data;

    if (!rates || typeof rates !== 'object') {
      throw new Error('Currency list response was empty.');
    }

    const currencyNames = getDisplayNameFormatter();

    return Object.keys(rates).reduce(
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
