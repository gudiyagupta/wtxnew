import { render } from '@testing-library/react';

import layout/layout from './public-layout';

describe('layout/layout', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<layout/layout />);
    expect(baseElement).toBeTruthy();
  });
});
