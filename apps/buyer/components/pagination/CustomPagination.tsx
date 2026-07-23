import ReactPaginate from 'react-paginate';
// import './Pagination.css';

export interface PaginatedItemsProps {
  totalItems: number; // total number of records
  currentPage: number; // current page index
  pageSize: number; // number of items per page
  onPageChange?: (selected: number) => void; // callback when page changes (offset mode)
  containerClass?: string; // custom css
  // 'numbered' (default, unchanged) shows every page number via react-paginate.
  // 'simple' shows only Prev / current page / Next — for lists backed by a search
  // index with a result-window depth limit, where jumping straight to a very high
  // page number can push a query past what the backend can safely serve.
  variant?: 'numbered' | 'simple';
  // Cursor-pagination mode for the 'simple' variant: pass hasNextPage/hasPreviousPage
  // straight from the API's `pageInfo` and Prev/Next call onPrev/onNext instead of
  // onPageChange. Required once the screen sends `direction`/`cursor` — a total÷pageSize
  // page count can no longer tell you whether another page exists.
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  onNext?: () => void;
  onPrev?: () => void;
}

const CustomPagination: React.FC<PaginatedItemsProps> = ({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  containerClass = '',
  variant = 'numbered',
  hasNextPage,
  hasPreviousPage,
  onNext,
  onPrev,
}) => {
  const pageCount = Math.ceil(totalItems / pageSize);
  const cursorMode = hasNextPage !== undefined || hasPreviousPage !== undefined;

  const handlePageClick = (event: { selected: number }) => {
    onPageChange?.(event?.selected);
  };

  if (variant === 'simple') {
    const isFirstPage = cursorMode ? !hasPreviousPage : currentPage <= 0;
    const isLastPage = cursorMode ? !hasNextPage : currentPage + 1 >= pageCount;
    const handlePrevClick = cursorMode ? onPrev : () => onPageChange?.(currentPage - 1);
    const handleNextClick = cursorMode ? onNext : () => onPageChange?.(currentPage + 1);

    return (
      <div
        className={`pagination-wrapper custom-pagination-simple ${containerClass}`}
        style={{ display: 'flex', alignItems: 'center', gap: '16px' }}
      >
        <button
          type="button"
          onClick={handlePrevClick}
          disabled={isFirstPage}
          style={{
            background: 'transparent',
            border: '1px solid #d0d5dd',
            borderRadius: '8px',
            color: isFirstPage ? '#98a2b3' : '#344054',
            cursor: isFirstPage ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            padding: '8px 16px',
          }}
        >
          {'< Prev'}
        </button>
        <span style={{ color: '#344054', fontSize: '14px', fontWeight: 600 }}>
          Page {pageCount === 0 ? 0 : currentPage + 1} of {pageCount}
        </span>
        <button
          type="button"
          onClick={handleNextClick}
          disabled={isLastPage}
          style={{
            background: 'transparent',
            border: '1px solid #d0d5dd',
            borderRadius: '8px',
            color: isLastPage ? '#98a2b3' : '#344054',
            cursor: isLastPage ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            padding: '8px 16px',
          }}
        >
          {'Next >'}
        </button>
      </div>
    );
  }

  return (
    <div className="pagination-wrapper">
      <ReactPaginate
        key={pageCount}
        breakLabel="..."
        nextLabel="Next >"
        onPageChange={handlePageClick}
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        pageCount={pageCount}
        previousLabel="< Prev"
        forcePage={currentPage}
        breakClassName={'break-me'}
        containerClassName={`custom-pagination ${containerClass}`}
        activeClassName={'selected'}
        disabledClassName={'disabled'}
      />
    </div>
  );
};
export default CustomPagination;
