import React from 'react';

interface TestimonialPaginationProps {
  total: number;
  current: number;
  onPageChange?: (page: number) => void;
}

export const TestimonialPagination: React.FC<TestimonialPaginationProps> = ({
  total,
  current,
}) => {
  return (
    <div className="flex items-center gap-2.5">
      {Array.from({ length: total }).map((_, index) => (
        <div key={index}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="7"
              cy="7"
              r="7"
              fill={index === current ? '#183B59' : '#E2E2E2'}
            />
          </svg>
        </div>
      ))}
    </div>
  );
};
