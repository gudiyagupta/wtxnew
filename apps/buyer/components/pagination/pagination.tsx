import React, { useEffect, useState } from 'react';
import ReactPaginate from 'react-paginate';

interface PaginatedItemsProps {
  itemsPerPage: number;
  items: any;
  itemOffset: any;
  setItemOffset: any;
}

const PaginatedItems: React.FC<PaginatedItemsProps> = ({
  itemsPerPage,
  items,
  setItemOffset,
  itemOffset,
}) => {
  const endOffset: number = itemOffset + itemsPerPage;
  console.log(`Loading items from ${itemOffset} to ${endOffset}`);
  const pageCount: number = Math.ceil(items.length / itemsPerPage);

  // Invoke when user clicks to request another page.
  const handlePageClick = (event: { selected: number }): void => {
    const newOffset = (event.selected * itemsPerPage) % items.length;
    console.log(
      `User requested page number ${event.selected}, which is offset ${newOffset}`
    );
    setItemOffset(newOffset);
  };

  return (
    <>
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
    </>
  );
};

// Example Items component for displaying current items

export default PaginatedItems;
