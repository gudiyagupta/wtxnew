/* eslint-disable*/
import { render } from '@testing-library/react';

import PublicLayout from './PublicLayout';

describe('Layout', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<PublicLayout />);
    expect(baseElement).toBeTruthy();
  });
});
