import { render } from '@testing-library/react';

import PublicLayout from './public-layout';

describe('PublicLayout', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<PublicLayout />);
    expect(baseElement).toBeTruthy();
  });
});
