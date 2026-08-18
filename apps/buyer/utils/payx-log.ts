/**
 * One prefix for the whole PayX flow, so a payment can be traced end to end by
 * typing `🚀 [payx]` into the browser console filter.
 *
 * The flow spans two hosts, a socket, an encrypted payload and a modal that
 * unmounts mid-sequence, which makes "what actually happened" the hardest
 * question to answer after the fact. Every step below logs the few fields that
 * identify it — never whole payloads, which are large, encrypted on the wire,
 * and mostly noise.
 *
 * These are deliberately always on, including production: the events they trace
 * are rare (one buyer, one payment) and they are the only record of a socket
 * event that has already been dispatched and lost. To silence them, gate
 * `emit` on `process.env.NODE_ENV !== 'production'`.
 */
const PREFIX = '🚀 [payx]';

const emit = (
  level: 'log' | 'warn' | 'error',
  message: string,
  detail?: unknown
) => {
  if (detail === undefined) {
    console[level](`${PREFIX} ${message}`);
    return;
  }
  console[level](`${PREFIX} ${message}`, detail);
};

export const payxLog = (message: string, detail?: unknown) =>
  emit('log', message, detail);

export const payxWarn = (message: string, detail?: unknown) =>
  emit('warn', message, detail);

export const payxError = (message: string, detail?: unknown) =>
  emit('error', message, detail);
