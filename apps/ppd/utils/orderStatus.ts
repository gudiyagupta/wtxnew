// Shared helpers for parsing and displaying order statuses, including the
// Cancelled / Disputed terminal states. Mirrors the seller mobile app's
// OrderStatus enum behaviour (fromValue / display / isCancelledOrDisputed)
// described in the Seller Cancel / Dispute Order web integration guide (§3).

// Map of normalised API status values -> human readable display labels.
export const ORDER_STATUS_LABELS: Record<string, string> = {
  ACCEPTED: 'Accepted',
  PAYMENT_INITIATED: 'Payment Initiated',
  PAYMENT_INITIALED: 'Payment Initiated',
  PAYMENT_PROCESSING: 'Payment Verified',
  PAYMENT_VERIFIED: 'Payment Verified',
  PAYMENT_FAILED: 'Payment Failed',
  ON_HOLD: 'On Hold',
  PROCESS: 'Process',
  PROCESSING: 'Processing',
  READY_FOR_PICKUP: 'Ready for Pickup',
  READY_FOR_PICKUP_SELLER: 'Ready for Pickup',
  READY_FOR_PICKUP_BUYER: 'Ready for Pickup',
  READY_FOR_PICKUP_PPD: 'Ready for Pickup',
  DELIVERED_TO_PPD: 'Delivered to PPD',
  IN_TRANSIT: 'In Transit',
  IN_TRANSIT_PPD: 'In Transit (PPD)',
  IN_TRANSIT_BUYER: 'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
  CANCEL: 'Cancelled',
  DISPUTED: 'Disputed',
  OPEN: 'Open',
  INITIATED: 'Initiated',
  PENDING_CONFIRMATION: 'Pending Confirmation',
  DRIVER_CONFIRMED: 'Driver Confirmed',
  REASSIGNMENT_REQUIRED: 'Reassignment Required',
};

/**
 * Normalise a raw status string: trim, uppercase, and collapse spaces/hyphens
 * into underscores so comparisons are resilient to formatting differences.
 */
export const normalizeOrderStatus = (raw?: string | null): string => {
  if (!raw) return '';
  return raw.trim().toUpperCase().replace(/[\s-]+/g, '_');
};

/**
 * Safe status parsing — returns the normalised value if it is a known status,
 * otherwise falls back to "OPEN" (guide §3.3).
 */
export const fromValue = (raw?: string | null): string => {
  const normalised = normalizeOrderStatus(raw);
  return normalised && ORDER_STATUS_LABELS[normalised] ? normalised : 'OPEN';
};

/**
 * Human readable label for a status. Falls back to snake_case -> Title Case
 * for any status not present in the map (guide §3.4).
 */
export const displayOrderStatus = (raw?: string | null): string => {
  const normalised = normalizeOrderStatus(raw);
  if (!normalised) return '';
  if (ORDER_STATUS_LABELS[normalised]) return ORDER_STATUS_LABELS[normalised];
  return normalised
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Single guard for cancelled / disputed terminal states. Use this everywhere
 * instead of scattering raw string comparisons (guide §3.2).
 */
export const isCancelledOrDisputed = (raw?: string | null): boolean => {
  const normalised = normalizeOrderStatus(raw);
  return (
    normalised === 'CANCELLED' ||
    normalised === 'CANCEL' ||
    normalised === 'DISPUTED'
  );
};
