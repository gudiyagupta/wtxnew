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
  INR: '₹',
  EUR: '€',
  GBP: '£',
  AED: 'د.إ',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  SGD: 'S$',
};

// ✅ Get stored currency (defaults to USD)
export const getCurrency = (): string => {
  if (typeof window === 'undefined') return 'USD';
  return Cookies.get(CURRENCY_KEY) || 'USD';
};

// ✅ Get stored conversion rate (defaults to 1)
export const getConversionRate = (): number => {
  if (typeof window === 'undefined') return 1;
  const rate = Cookies.get(RATE_KEY);
  return rate ? parseFloat(rate) : 1;
};

// ✅ Fetch conversion rate from Frankfurter API
export const fetchConversionRate = async (
  currency: string
): Promise<number> => {
  if (currency === 'USD') {
    Cookies.set(RATE_KEY, '1');
    return 1;
  }

  try {
    const res = await fetch(
      getCurrencyApiUrl({
        base_currency: 'USD',
        currencies: currency,
      })
    );
    const data = await res.json();
    const rate = data?.data?.[currency];
    if (rate) {
      Cookies.set(RATE_KEY, rate.toString());
      return rate;
    }
  } catch (err) {
    console.error('Error fetching conversion rate:', err);
  }

  return 1;
};

// ✅ Set selected currency and fetch rate
export const setCurrency = async (currency: string): Promise<void> => {
  if (typeof window === 'undefined') return;
  Cookies.set(CURRENCY_KEY, currency);
  await fetchConversionRate(currency);
};

// ✅ Fetch list of currencies
export const fetchCurrencies = async (): Promise<Record<string, string>> => {
  try {
    const res = await fetch(getCurrencyApiUrl({ base_currency: 'USD' }));
    const data = await res.json();
    const rates = data?.data;

    if (!rates || typeof rates !== 'object') {
      return {};
    }

    const currencyNames =
      typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(['en'], { type: 'currency' })
        : null;

    return Object.keys(rates).reduce(
      (acc, code) => {
        acc[code] = currencyNames?.of(code) || code;
        return acc;
      },
      {} as Record<string, string>
    );
  } catch (err) {
    console.error('Error fetching currencies:', err);
    return {};
  }
};

// ✅ Convert price using stored rate (non-reactive)
export const convertPriceInstant = (price: number | string): string => {
  const currency = getCurrency();
  const rate = getConversionRate();
  const amount = parseFloat(price as string);
  if (isNaN(amount)) return "Invalid price";

  const converted = amount * rate;
  const formatted =
    converted % 1 === 0 ? converted.toFixed(0) : converted.toFixed(2); // 👈 smart formatting
  const symbol = currencySymbols[currency] || currency;

  return `${symbol} ${formatted}`;
};
export function useConvertedPrice() {
  const { currency, rate } = useCurrency();

  const convertPrice = (price: number | string): string => {
    const amount = parseFloat(price as string);
    if (isNaN(amount)) return "Invalid price";

    const converted = amount * rate;
    // 👇 Only show decimals if needed
    const formatted =
      converted % 1 === 0 ? converted.toFixed(0) : converted.toFixed(2);

    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${formatted}`;
  };

  return { convertPrice, currency, rate };
}

