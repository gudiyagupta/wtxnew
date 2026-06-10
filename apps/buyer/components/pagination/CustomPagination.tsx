import ReactPaginate from 'react-paginate';
// import './Pagination.css';

export interface PaginatedItemsProps {
  totalItems: number; // total number of records
  currentPage: number; // current page index
  pageSize: number; // number of items per page
  onPageChange: (selected: number) => void; // callback when page changes
  containerClass?: string; // custom css
}

const CustomPagination: React.FC<PaginatedItemsProps> = ({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  containerClass = '',
}) => {
  const pageCount = Math.ceil(totalItems / pageSize);

  const handlePageClick = (event: { selected: number }) => {
    onPageChange(event?.selected);
  };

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
