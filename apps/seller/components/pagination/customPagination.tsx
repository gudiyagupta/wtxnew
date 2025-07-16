import React from 'react';
import './index.css';

interface PaginatedItemsProps {
  handlePageChange: (page: number) => void;
  totalPages: number;
  currentPage: number;
} 

const CustomPaginatedItems: React.FC<PaginatedItemsProps> = ({
  currentPage,
  totalPages,
  handlePageChange,
}) => {
  const maxVisiblePages = 5;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= maxVisiblePages + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      const left = Math.max(currentPage - 2, 1);
      const right = Math.min(currentPage + 2, totalPages);

      if (left > 2) {
        pages.push(1, '...');
      } else {
        for (let i = 1; i < left; i++) pages.push(i);
      }

      for (let i = left; i <= right; i++) pages.push(i);

      if (right < totalPages - 1) {
        pages.push('...', totalPages);
      } else {
        for (let i = right + 1; i <= totalPages; i++) pages.push(i);
      }
    }

    return pages;
  };

  return (
    <div className="my-4 p-4">
      <ul className="custom-pagination d-flex flex-wrap gap-1">
        {/* Prev Button */}
        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
          <a
            className="page-link"
            onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
            style={{ cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
          >
            « Previous
          </a>
        </li>

        {/* Page Numbers */}
        {getPageNumbers().map((page, index) => (
          <li
            key={index}
            className={`page-item ${page === currentPage ? 'selected' : ''} ${
              page === '...' ? 'disabled' : ''
            }`}
          >
            {page === '...' ? (
              <span className="page-link">...</span>
            ) : (
              <a
                className="page-link"
                onClick={() => handlePageChange(Number(page))}
              >
                {page}
              </a>
            )}
          </li>
        ))}

        {/* Next Button */}
        <li
          className={`page-item ${
            currentPage === totalPages ? 'disabled' : ''
          }`}
        >
          <a
            className="page-link"
            onClick={() =>
              currentPage < totalPages && handlePageChange(currentPage + 1)
            }
            style={{
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Next »
          </a>
        </li>
      </ul>
    </div>
  );
};

export default CustomPaginatedItems;
