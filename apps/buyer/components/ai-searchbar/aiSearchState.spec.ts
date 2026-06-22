import { getSearchOutcome, isUsableAiIntent } from './aiSearchState';

describe('AI search state policy', () => {
  it('accepts only successfully parsed intent', () => {
    expect(isUsableAiIntent({ parse_status: 'parsed', product: 'onion' })).toBe(true);
    expect(isUsableAiIntent({ parse_status: 'failed', product: null })).toBe(false);
    expect(isUsableAiIntent({ parse_status: 'no_intent', product: null })).toBe(false);
  });

  it('keeps a constrained zero-result response empty', () => {
    expect(getSearchOutcome({ products: [], totalHits: 0 })).toEqual({
      products: [],
      totalHits: 0,
      hasNoResults: true,
    });
  });
});
