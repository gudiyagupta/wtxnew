const MILLISECONDS_IN_DAY = 1000 * 60 * 60 * 24;
const ISO_DATE_PREFIX_REGEX = /^(\d{4})-(\d{2})-(\d{2})(?:$|T|\s)/;

const normalizeToStartOfDay = (date: Date): Date => {
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);
  return normalizedDate;
};

export const parseDatePreservingLocalDate = (
  value?: string | Date | null
): Date | null => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value);
  }

  const datePrefixMatch = value.match(ISO_DATE_PREFIX_REGEX);
  if (datePrefixMatch) {
    const [, year, month, day] = datePrefixMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

export const getMinRfqExpiryDate = (referenceDate: Date = new Date()): Date => {
  const minimumDate = normalizeToStartOfDay(referenceDate);
  minimumDate.setDate(minimumDate.getDate() + 1);
  return minimumDate;
};

export const getCalendarDayDifference = (
  value?: string | Date | null,
  referenceDate: Date = new Date()
): number | null => {
  const parsedDate = parseDatePreservingLocalDate(value);
  if (!parsedDate) {
    return null;
  }

  const normalizedParsedDate = normalizeToStartOfDay(parsedDate);
  const normalizedReferenceDate = normalizeToStartOfDay(referenceDate);

  return Math.round(
    (normalizedParsedDate.getTime() - normalizedReferenceDate.getTime()) /
      MILLISECONDS_IN_DAY
  );
};

export const isPastCalendarDate = (
  value?: string | Date | null,
  referenceDate: Date = new Date()
): boolean => {
  const differenceInDays = getCalendarDayDifference(value, referenceDate);
  return differenceInDays !== null && differenceInDays < 0;
};

export const formatCalendarDateForApi = (
  value?: string | Date | null
): string | null => {
  const parsedDate = parseDatePreservingLocalDate(value);
  if (!parsedDate) {
    return null;
  }

  const year = parsedDate.getFullYear();
  const month = `${parsedDate.getMonth() + 1}`.padStart(2, '0');
  const day = `${parsedDate.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const formatCalendarDateTimeUtcForApi = (
  value?: string | Date | null
): string | null => {
  const parsedDate = parseDatePreservingLocalDate(value);
  if (!parsedDate) {
    return null;
  }

  const utcDate = new Date(
    Date.UTC(
      parsedDate.getFullYear(),
      parsedDate.getMonth(),
      parsedDate.getDate(),
      23,
      59,
      59,
      999
    )
  );

  return utcDate.toISOString();
};
