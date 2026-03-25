import { render } from '@testing-library/react';

import LogCard from './log-card';

describe('LogCard', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <LogCard
        from="Origin"
        to="Destination"
        price="100"
        days="3"
        weight="10kg"
        logistics="Test Logistics"
      />
    );
    expect(baseElement).toBeTruthy();
  });
});
