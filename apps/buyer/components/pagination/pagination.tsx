import React, { useEffect, useState } from 'react';
import ReactPaginate from 'react-paginate';

interface PaginatedItemsProps {
  itemsPerPage: number;
  items: any;
  setItemOffset: any;
}

const PaginatedItems: React.FC<PaginatedItemsProps> = ({
  itemsPerPage,
  items,
  setItemOffset,
}) => {
  const pageCount: number = Math.ceil(items.length / itemsPerPage);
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
        />
      </div>
    </>
  );
};

// Example Items component for displaying current items

export default PaginatedItems;
