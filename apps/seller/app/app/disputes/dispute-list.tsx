'use client';
// third party modules
import React, { useState } from 'react';
// custom
import { Spinner } from '@wtx/shared/ui';
import CreateRequestModal from './CreateRequestModal';
import disputeListData from '../../../data/disputeList.json';

const DisputeList = () => {
  // states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [openCreateRequestModal, setOpenCreateRequestModal] = useState<boolean>(false);

  // function to handle request modal
  const handleOpenRequestModal = () => {
    setOpenCreateRequestModal(true);
  };

  return (
    <>
      <div>
        {/* page title */}
        <div className="d-flex justify-content-between mb-5">
          <div>
            <h2>Disputes</h2>
          </div>
          <button className="btn btn-dark" onClick={handleOpenRequestModal}>
            Create New Support Ticket
          </button>
        </div>
        {/* request list */}
      </div>
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg py-3">
            <Spinner show={isLoading}>
              <div className="card-body pt-2">
                <div className="table-responsive">
                  <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-primary-subtle">
                      <tr>
                        {disputeListData?.data[
                          disputeListData?.data?.length - 1
                        ].tableColumn?.map((column: any) => (
                          <th key={column?.name}>
                            <span>{column?.name}</span>
                            <span
                              className={`${
                                !column?.status && 'd-none'
                              } cursor-pointer`}
                              style={{ marginLeft: '5px' }}
                              onClick={() => {
                                // setKeyName(column?.key);
                                // sortTable(column?.key);
                              }}
                            >
                              <i
                                className="fa fa-fw fa-sort"
                                // onClick={() => setStatusToggle(!statusToggle)}
                              ></i>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="text-center py-15">
                        <td colSpan={10}>
                          <h3 className="m-0 text-muted py-4">
                            <i className="fa fa-warning me-2" />
                            No Requests Found
                          </h3>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                {/* pagination */}
                {/* {productList && productList?.length > 0 && (
                  <PaginatedItems
                    itemsPerPage={itemsPerPage}
                    items={productList}
                    setItemOffset={setItemOffset}
                    currentPage={itemOffset}
                  />
                )} */}
              </div>
            </Spinner>
          </div>
        </div>
      </div>

      {/* request modal */}
      {openCreateRequestModal && (
        <CreateRequestModal
          handleClose={() => setOpenCreateRequestModal(false)}
        />
      )}
    </>
  );
};

export default DisputeList;
