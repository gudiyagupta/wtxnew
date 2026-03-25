import { render } from '@testing-library/react';

import BlogCard from './blog-card';

describe('BlogCard', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <BlogCard
        image="/test-image.png"
        heading="Test Heading"
        text="Test body"
        date="2026-03-24"
        readtime="5 min"
      />
    );
    expect(baseElement).toBeTruthy();
  });
});
