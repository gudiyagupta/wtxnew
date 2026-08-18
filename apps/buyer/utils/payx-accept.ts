/**
 * The id to hand to Accept RFQ, pulled from an `orderPurchased` payload.
 *
 * Three different values in this flow are all called some variant of
 * "transaction id" and only one of them works here (§13.5 of the integration
 * contract):
 *
 *   payload.paymentId            payment-engine Payment id  ← the one to send
 *   payload.payxTransactionId    PayX transaction `_id` (Mongo ObjectId)
 *   pendingTxs[].transactionId   PayX's human-readable reference code
 *
 * The last two live on the same PayX document, which is why they look
 * interchangeable and are not. Accept RFQ resolves the payment by `paymentId`;
 * either of the others is silently the wrong record.
 *
 * `plaidTransactionId` stays as a fallback only for payloads predating §4.3 —
 * it is null on the CRB rail, which is why the fallback existed at all. Once
 * PayX ships §4.3, stage INITIATED always carries `paymentId` and the fallback
 * is never reached.
 */
export const resolveAcceptPaymentId = (payload: any): string | undefined => {
  const id = payload?.paymentId ?? payload?.plaidTransactionId;
  return id ? String(id) : undefined;
};
