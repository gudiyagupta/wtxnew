import React from 'react';
import './index.css';
interface PaginatedItemsProps {
  handlePageChange: any;
  totalPages: any;
  currentPage: number;
}
const CustomPaginatedItems: React.FC<PaginatedItemsProps> = ({
  currentPage,
  totalPages,
  handlePageChange,
}) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="my-4 p-4">
      <ul className="custom-pagination">
        {/* Prev Button */}
        <li className={`${currentPage === 1 ? 'disabled' : ''}`}>
          <a
            onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
            className={currentPage === 1 ? 'cursor-not-allowed' : ''}
          >
            « Previous
          </a>
        </li>

        {/* Page Numbers */}
        {pages.map((page) => (
          <li
            key={page}
            className={`${page === currentPage ? 'selected' : ''}`}
          >
            <a onClick={() => handlePageChange(page)}>{page}</a>
          </li>
        ))}

        {/* Next Button */}
        <li className={`${currentPage === totalPages ? 'disabled' : ''}`}>
          <a
            onClick={() =>
              currentPage < totalPages && handlePageChange(currentPage + 1)
            }
            className={currentPage === totalPages ? 'cursor-not-allowed' : ''}
          >
            Next »
          </a>
        </li>
      </ul>
    </div>
  );
};
export default CustomPaginatedItems;
