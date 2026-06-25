import { matchSmartFillProduct } from './formHelpers';

const catalog = (...names: string[]) =>
  names.map((productName, i) => ({ id: 20250 + i, productName }));

describe('matchSmartFillProduct', () => {
  it('does NOT match "Red Onion" against a catalog of [Red Spinach, Green Chili] (the QA bug)', () => {
    const r = matchSmartFillProduct(
      { productName: 'Red Onion', blobText: 'red onion fresh produce agricultural' },
      catalog('Red Spinach', 'Green Chili')
    );
    expect(r).toBeNull();
  });

  it('matches when the catalog contains Red Onion', () => {
    const r = matchSmartFillProduct(
      { productName: 'Red Onion' },
      catalog('Red Spinach', 'Red Onion')
    );
    expect(r?.product.productName).toBe('Red Onion');
  });

  it('matches plural variation: "Red Onion" vs catalog "Red Onions"', () => {
    const r = matchSmartFillProduct({ productName: 'Red Onion' }, catalog('Red Onions'));
    expect(r?.product.productName).toBe('Red Onions');
  });

  it('matches with whitespace/case noise', () => {
    const r = matchSmartFillProduct(
      { productName: '  RED   onion ' },
      catalog('red onion')
    );
    expect(r).not.toBeNull();
  });

  it('returns null for an empty extracted name', () => {
    expect(matchSmartFillProduct({ productName: '' }, catalog('Red Onion'))).toBeNull();
  });

  it('returns null for an empty catalog', () => {
    expect(matchSmartFillProduct({ productName: 'Red Onion' }, [])).toBeNull();
  });

  it('returns null for a null/undefined catalog', () => {
    expect(matchSmartFillProduct({ productName: 'Red Onion' }, null)).toBeNull();
    expect(matchSmartFillProduct({ productName: 'Red Onion' }, undefined)).toBeNull();
  });

  it('does not match on a shared generic modifier alone (no distinguishing token)', () => {
    // both share only "organic"
    const r = matchSmartFillProduct(
      { productName: 'Organic Onion' },
      catalog('Organic Spinach')
    );
    expect(r).toBeNull();
  });

  it('uses blob only as a tiebreaker, never as the sole basis', () => {
    // name has zero overlap; blob mentions spinach — must still NOT match
    const r = matchSmartFillProduct(
      { productName: 'Carrot', blobText: 'this shipment also references spinach' },
      catalog('Red Spinach')
    );
    expect(r).toBeNull();
  });

  it('matches the higher-Jaccard candidate when two are eligible', () => {
    const r = matchSmartFillProduct(
      { productName: 'Red Onion' },
      catalog('Onion', 'Red Onion') // both eligible; exact wins (Jaccard 1.0 > 0.5)
    );
    expect(r?.product.productName).toBe('Red Onion');
  });

  it('matches a single-word distinguishing name ("Onion" vs "Red Onion")', () => {
    // {onion} vs {red, onion}: Jaccard = 1/2 = 0.5 (>= threshold), distinguishing = onion
    const r = matchSmartFillProduct({ productName: 'Onion' }, catalog('Red Onion'));
    expect(r?.product.productName).toBe('Red Onion');
  });
});
