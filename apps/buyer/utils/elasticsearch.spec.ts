import { buildProductSearchQuery } from './elasticsearch';

describe('buildProductSearchQuery', () => {
  it('requires an AI product to match the product name fields', () => {
    const query = buildProductSearchQuery('onion', {
      searchMode: 'ai-strict',
      relevanceSort: true,
    });

    const eligibility = JSON.stringify(query.query.bool.must[1]);
    expect(eligibility).toContain('searchableName');
    expect(eligibility).toContain('name');
    expect(eligibility).not.toContain('"keywords"');
    expect(query.query.bool.should).toEqual([
      { match: { keywords: { query: 'onion', operator: 'or', boost: 1 } } },
    ]);
  });

  it('combines AI product, country, and verification with hard AND filters', () => {
    const query = buildProductSearchQuery('onion', {
      searchMode: 'ai-strict',
      countries: ['India'],
      wtxApprovedSeller: true,
    });

    expect(query.query.bool.filter).toEqual(
      expect.arrayContaining([
        { terms: { country: ['India'] } },
        { term: { wtxApprovedSeller: true } },
      ])
    );
    expect(query.query.bool.must).toHaveLength(2);
  });

  it('keeps keyword matching in standard search mode', () => {
    const query = buildProductSearchQuery('onion', { searchMode: 'standard' });

    expect(JSON.stringify(query.query)).toContain('"keywords"');
  });

  it('excludes suspended sellers for every AI match branch', () => {
    const query = buildProductSearchQuery('onion', { searchMode: 'ai-strict' });

    expect(query.query.bool.must_not).toEqual([{ term: { isSellerSuspended: true } }]);
  });
});
