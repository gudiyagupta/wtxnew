export type IntentParseStatus = 'parsed' | 'no_intent' | 'failed';

export const isUsableAiIntent = (
  intent: unknown
): intent is Record<string, unknown> & { parse_status: 'parsed' } =>
  Boolean(
    intent &&
      typeof intent === 'object' &&
      (intent as Record<string, unknown>).parse_status === 'parsed'
  );

export const getSearchOutcome = <T>(result: {
  products?: T[];
  totalHits?: number;
}) => {
  const products = result.products || [];
  const totalHits = result.totalHits || 0;
  return {
    products,
    totalHits,
    hasNoResults: products.length === 0 && totalHits === 0,
  };
};
