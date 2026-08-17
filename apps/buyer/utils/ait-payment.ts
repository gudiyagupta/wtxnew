const PLATFORM_FEE_TYPE = 'platform fee';

const MONEY_DP = 4;
const MONEY_FACTOR = 10 ** MONEY_DP;

const roundMoney = (value: unknown) => {
  const numeric = Number(value);
  return Number.isFinite(numeric)
    ? Math.round(numeric * MONEY_FACTOR) / MONEY_FACTOR
    : 0;
};

export type PlatformFeeEntry = {
  feeType?: string | null;
  feeValue?: number | null;
};

export const resolvePlatformFeePercent = (
  feeList?: PlatformFeeEntry[] | null
): number => {
  const entry = (feeList ?? []).find(
    (fee) => String(fee?.feeType ?? '').trim().toLowerCase() === PLATFORM_FEE_TYPE
  );
  const value = Number(entry?.feeValue);
  return Number.isFinite(value) && value > 0 ? value : 0;
};

export type AitPaymentAmounts = {
  principal: number;
  platformFee: number;
  chargeAmount: number;
};

export const buildAitPaymentAmounts = ({
  principal,
  feeBase,
  platformFeePercent,
}: {
  principal: unknown;
  feeBase?: unknown;
  platformFeePercent: unknown;
}): AitPaymentAmounts => {
  const safePrincipal = Math.max(0, roundMoney(principal));
  const base =
    feeBase === undefined || feeBase === null
      ? safePrincipal
      : Math.max(0, roundMoney(feeBase));
  const percent = Math.max(0, Number(platformFeePercent) || 0);
  const platformFee = roundMoney((base * percent) / 100);

  return {
    principal: safePrincipal,
    platformFee,
    chargeAmount: roundMoney(safePrincipal + platformFee),
  };
};

export const toAmountString = (value: unknown) =>
  roundMoney(value)
    .toFixed(MONEY_DP)
    .replace(/(\.\d{2}\d*?)0+$/, '$1');

export const formatAitCurrency = (value: unknown, currency = 'USD') => {
  const numeric = Number(value);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: MONEY_DP,
  }).format(Number.isFinite(numeric) ? numeric : 0);
};

export type AitFinalAmountBreakdown = {
  gross: number;
  intentFeeCredited: number;
  netOwed: number;
};

export const resolveAitFinalAmounts = (
  finalPayment?: {
    amount?: number | null;
    grossAmount?: number | null;
    intentFeeApplied?: number | null;
  } | null,
  intentFee?: {
    amount?: number | null;
    status?: string | null;
    paidAt?: string | null;
  } | null
): AitFinalAmountBreakdown => {
  const gross = roundMoney(finalPayment?.grossAmount ?? finalPayment?.amount ?? 0);

  const applied = finalPayment?.intentFeeApplied;
  const intentFeePaid =
    applied !== null && applied !== undefined
      ? roundMoney(applied)
      : intentFee?.paidAt ||
          String(intentFee?.status ?? '').trim().toUpperCase() === 'PAID'
        ? roundMoney(intentFee?.amount)
        : 0;

  const intentFeeCredited = Math.min(Math.max(0, intentFeePaid), gross);

  return {
    gross,
    intentFeeCredited,
    netOwed: roundMoney(gross - intentFeeCredited),
  };
};
