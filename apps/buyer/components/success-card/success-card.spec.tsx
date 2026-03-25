import { render } from '@testing-library/react';

import SuccessCard from './success-card';

describe('SuccessCard', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <SuccessCard
        image="/test-image.png"
        category="Test Category"
        heading="Test Heading"
        text="Test body"
      />
    );
    expect(baseElement).toBeTruthy();
  });
});
