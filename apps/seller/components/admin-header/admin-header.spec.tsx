import { render } from '@testing-library/react';

import AdminHeader from './admin-header';

describe('AdminHeader', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<AdminHeader />);
    expect(baseElement).toBeTruthy();
  });
});
