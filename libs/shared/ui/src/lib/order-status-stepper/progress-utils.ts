export interface TransxProgressInput {
  TotalTransxUnits?: number;
  TransxDelivered?: number;
  TransxInTransit?: number;
  TransxReadyForPickUp?: number;
}

export interface TransxProgressState {
  total: number;
  delivered: number;
  inTransit: number;
  readyForPickUp: number;
  readyTotal: number;
  inTransitTotal: number;
  progressToReady: number;
  progressToInTransit: number;
  progressToDelivered: number;
  hasStarted: boolean;
  fullyDelivered: boolean;
  useTransxProgress: boolean;
}

export interface InboundProgressInput {
  TotalInboundUnits?: number;
  InboundDelivered?: number;
  InboundInTransit?: number;
}

export interface InboundProgressState {
  total: number;
  delivered: number;
  inTransit: number;
  progress: number;
  inboundComplete: boolean;
  useInboundProgress: boolean;
}

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

export const getTransxProgress = (
  timeline?: TransxProgressInput,
  enabled = true
): TransxProgressState => {
  const total = Number(timeline?.TotalTransxUnits ?? 0) || 0;
  const deliveredRaw = Number(timeline?.TransxDelivered ?? 0) || 0;
  const inTransitRaw = Number(timeline?.TransxInTransit ?? 0) || 0;
  const readyRaw = Number(timeline?.TransxReadyForPickUp ?? 0) || 0;

  const delivered = clamp(deliveredRaw, 0, total || 0);
  const inTransit = clamp(inTransitRaw, 0, total || 0);
  const readyForPickUp = clamp(readyRaw, 0, total || 0);
  const readyTotal = readyForPickUp + inTransit + delivered;
  const inTransitTotal = inTransit + delivered;

  const useTransxProgress = enabled && total > 0;
  const progressToReady = total > 0 ? readyTotal / total : 0;
  const progressToInTransit = total > 0 ? inTransitTotal / total : 0;
  const progressToDelivered = total > 0 ? delivered / total : 0;
  const hasStarted = inTransitTotal > 0;
  const fullyDelivered = total > 0 && delivered >= total;

  return {
    total,
    delivered,
    inTransit,
    readyForPickUp,
    readyTotal,
    inTransitTotal,
    progressToReady,
    progressToInTransit,
    progressToDelivered,
    hasStarted,
    fullyDelivered,
    useTransxProgress,
  };
};

export const getInboundProgress = (
  timeline?: InboundProgressInput
): InboundProgressState => {
  const total = Number(timeline?.TotalInboundUnits ?? 0) || 0;
  const deliveredRaw = Number(timeline?.InboundDelivered ?? 0) || 0;
  const inTransitRaw = Number(timeline?.InboundInTransit ?? 0) || 0;
  const delivered = clamp(deliveredRaw, 0, total || 0);
  const inTransit = clamp(inTransitRaw, 0, total || 0);
  const useInboundProgress = total > 0;
  const progress = total > 0 ? delivered / total : 0;
  const inboundComplete = !useInboundProgress || delivered >= total;

  return {
    total,
    delivered,
    inTransit,
    progress,
    inboundComplete,
    useInboundProgress,
  };
};
