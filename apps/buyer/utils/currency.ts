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

export const currencySymbols: Record<string, string> = {
  USD: '$',
  INR: '\u20B9',
  EUR: '\u20AC',
  GBP: '\u00A3',
  AED: '\u062F.\u0625',
  JPY: '\u00A5',
  CAD: 'C$',
  AUD: 'A$',
  SGD: 'S$',
};

const getDisplayNameFormatter = () => {
  if (typeof Intl === 'undefined' || typeof Intl.DisplayNames !== 'function') {
    return null;
  }

  return new Intl.DisplayNames(['en'], { type: 'currency' });
};

const getLocalCurrencyFallback = (): Record<string, string> => {
  const formatter = getDisplayNameFormatter();
  const intlWithSupportedValues = Intl as typeof Intl & {
    supportedValuesOf?: (key: string) => string[];
  };

  const supportedCodes =
    typeof intlWithSupportedValues.supportedValuesOf === 'function'
      ? intlWithSupportedValues.supportedValuesOf('currency')
      : [];

  const codes =
    supportedCodes.length > 0 ? supportedCodes : Object.keys(currencySymbols);

  return codes.reduce(
    (acc, code) => {
      const normalizedCode = code.toUpperCase();
      acc[normalizedCode] = formatter?.of(normalizedCode) || normalizedCode;
      return acc;
    },
    {} as Record<string, string>
  );
};

const FALLBACK_CURRENCIES = getLocalCurrencyFallback();

const fetchJson = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const errorData = await response.json();
      if (errorData?.message) {
        message = errorData.message;
      }
    } catch {
      // Keep the default message when the response is not JSON.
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
    console.error('Error fetching conversion rate:', err);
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
        return acc;
      },
      {} as Record<string, string>
    );
  } catch (err) {
    console.error('Error fetching currencies:', err);
    return FALLBACK_CURRENCIES;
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

  return `${symbol} ${formatted}`;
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
