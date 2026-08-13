import { render } from '@testing-library/react';
// Deep import to avoid the @wtx/shared/ui barrel, which pulls in `swiper/css`
// (a global stylesheet jest cannot parse).
import { RfqCard } from '../../../../../libs/shared/ui/src/lib/rfq-card/rfq-card';
import { RfqItem } from '../../../../../libs/shared/ui/src/lib/rfq-card/types';

const baseRfq: RfqItem = {
  id: 'rfq-1',
  title: 'Cucumber',
  buyer: 'Bikram Buyer',
  buyerId: 'b-1',
  description: 'Fresh cucumbers',
  status: 'Open',
  createdAt: '2026-06-13T00:00:00.000Z',
  metrics: { views: 2, replies: 0, quotations: 0 },
};

describe('RfqCard — BRD §10 two-badge rule', () => {
  it('risky recommended card shows % Match + Oversell Risk, and no third badge', () => {
    const { getByText, queryByText, container } = render(
      <RfqCard
        rfq={{
          ...baseRfq,
          isAiRecommended: true,
          matchScorePercent: 90,
          oversellRisk: true,
          recommendationBadge: 'OVERSELL_RISK',
        }}
      />
    );
    expect(getByText('90% Match')).toBeTruthy();
    expect(getByText('Oversell Risk')).toBeTruthy();
    expect(queryByText('Best Match')).toBeNull();
    expect(queryByText('Stock Fit')).toBeNull();
    // Exactly two badge pills (match + risk); status/views are plain text.
    expect(container.querySelectorAll('.badge').length).toBe(2);
  });

  it('safe high-fit recommended card shows % Match + Best Match', () => {
    const { getByText, queryByText, container } = render(
      <RfqCard
        rfq={{
          ...baseRfq,
          isAiRecommended: true,
          matchScorePercent: 92,
          oversellRisk: false,
          recommendationBadge: 'BEST_MATCH',
        }}
      />
    );
    expect(getByText('92% Match')).toBeTruthy();
    expect(getByText('Best Match')).toBeTruthy();
    expect(queryByText('Oversell Risk')).toBeNull();
    expect(container.querySelectorAll('.badge').length).toBe(2);
  });

  it('unknown-risk recommended card never shows Risk or a false Stock Fit', () => {
    const { getByText, queryByText, container } = render(
      <RfqCard
        rfq={{
          ...baseRfq,
          isAiRecommended: true,
          matchScorePercent: 88,
          oversellRisk: null,
          recommendationBadge: null,
        }}
      />
    );
    expect(getByText('88% Match')).toBeTruthy();
    expect(queryByText('Oversell Risk')).toBeNull();
    expect(queryByText('Stock Fit')).toBeNull();
    // Only the % Match badge; no secondary badge.
    expect(container.querySelectorAll('.badge').length).toBe(1);
  });

  it('hides the % Match badge below the 85% display threshold', () => {
    const { queryByText, getByText } = render(
      <RfqCard
        rfq={{
          ...baseRfq,
          isAiRecommended: true,
          matchScorePercent: 75,
          oversellRisk: true,
          recommendationBadge: 'OVERSELL_RISK',
        }}
      />
    );
    expect(queryByText('75% Match')).toBeNull();
    // The rest of the card is untouched — the risk badge still shows.
    expect(getByText('Oversell Risk')).toBeTruthy();
  });

  it('shows the % Match badge exactly at the 85% threshold', () => {
    const { getByText } = render(
      <RfqCard
        rfq={{ ...baseRfq, isAiRecommended: true, matchScorePercent: 85 }}
      />
    );
    expect(getByText('85% Match')).toBeTruthy();
  });

  it('ordinary (non-recommended) card keeps status + Viewed badges, no recommendation badge', () => {
    const { getByText, queryByText } = render(
      <RfqCard rfq={{ ...baseRfq }} />
    );
    expect(getByText('Open')).toBeTruthy();
    expect(getByText('2 Viewed')).toBeTruthy();
    expect(queryByText('Oversell Risk')).toBeNull();
  });
});
