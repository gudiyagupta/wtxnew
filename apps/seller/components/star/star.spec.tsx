import { render } from '@testing-library/react';

import Star from './star';

describe('Star', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Star rating={0} maxRating={5} />);
    expect(baseElement).toBeTruthy();
  });
});
