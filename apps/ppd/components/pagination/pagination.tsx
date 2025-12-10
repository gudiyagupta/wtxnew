import React from 'react';
import ReactPaginate from 'react-paginate';

interface PaginatedItemsProps {
  itemsPerPage: number;
  items: any;
  setItemOffset: any;
  currentPage: number;
  previousLabel?: React.ReactNode;
  nextLabel?: React.ReactNode;
}

const PaginatedItems: React.FC<PaginatedItemsProps> = ({
  itemsPerPage,
  items,
  setItemOffset,
  currentPage,
  previousLabel = '< Previous',
  nextLabel = 'Next >',
}) => {
  const pageCount: number = Math.ceil(items?.length / itemsPerPage);
  const handlePageClick = (event: { selected: number }): void => {
    setItemOffset(event.selected);
  };

  return (
    <>
      <div className="mt-2 nb-8">
        {items?.length > 10 && (
          <ReactPaginate
            breakLabel="..."
            nextLabel={nextLabel}
            onPageChange={handlePageClick}
            // pageRangeDisplayed={5}
            pageCount={pageCount}
            previousLabel={previousLabel}
            renderOnZeroPageCount={null}
            breakClassName={'break-me'}
            // marginPagesDisplayed={2}
            containerClassName={'custom-pagination'}
            activeClassName={'selected'}
            disabledClassName={'disabled'}
            forcePage={currentPage}
          />
        )}
      </div>
    </>
  );
};

// Example Items component for displaying current items

export default PaginatedItems;
