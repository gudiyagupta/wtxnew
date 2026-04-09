import React, { useEffect, useState } from 'react';
import ReactPaginate from 'react-paginate';

interface PaginatedItemsProps {
  itemsPerPage: number;
  items: any;
  setItemOffset: any;
  currentPage?: number;
  totalItemsCount?: number;
}

const PaginatedItems: React.FC<PaginatedItemsProps> = ({
  itemsPerPage,
  items,
  setItemOffset,
  currentPage,
  totalItemsCount,
}) => {
  const pageCount: number = Math.ceil(
    (typeof totalItemsCount === 'number' ? totalItemsCount : items.length) /
    itemsPerPage
  );
  const handlePageClick = (event: { selected: number }): void => {
    setItemOffset(event.selected);
  };

  return (
    <>
      <div className="mt-2 nb-8 p-3">
        <ReactPaginate
          breakLabel="..."
          nextLabel="next >"
          onPageChange={handlePageClick}
          // pageRangeDisplayed={5}
          pageCount={pageCount}
          previousLabel="< previous"
          renderOnZeroPageCount={null}
          breakClassName={'break-me'}
          // marginPagesDisplayed={2}
          containerClassName={'custom-pagination'}
          activeClassName={'selected'}
          disabledClassName={'disabled'}
          forcePage={currentPage}
        />
      </div>
    </>
  );
};

// Example Items component for displaying current items

export default PaginatedItems;
