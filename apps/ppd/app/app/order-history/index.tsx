/* eslint-disable */
'use client';

import { useState } from 'react';
import orderStatusData from '../../../data/order_status.json';
import newOrderData from '../../../data/new-order-history-data.json';
import { TableHeader } from '@wtx/shared/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import viewIcon from '../../../assets/eyeIcon.png';
import Filters from 'apps/ppd/components/modal/order-history-filter';
import ExpandableContent from './expandable';
import chevronUpIcon from '../../../assets/dropup.png';
import chevronDownIcon from '../../../assets/dropdown.png';

interface Orders {
  id: string;
  buyer: {
    name: string;
  };
  orderDate: string;
  orderStatus: string;
  total: number | string;
  code: string;
}

interface OrdersProps {}

function OrderHistory(props: OrdersProps) {
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);
  const [currentSeller, setcurrentSeller] = useState<any>('');
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Array<Orders>>();
  const [totalOrders, setTotalOrders] = useState<number>(
    newOrderData?.data?.length
  );
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>('');
  //   const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [count, setCount] = useState<number | null>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  const toggleExpand = (index: number) => {
    const currentIndex = expandedRows.indexOf(index);
    const newExpandedRows = [...expandedRows];
    if (currentIndex === -1) {
      newExpandedRows.push(index);
    } else {
      newExpandedRows.splice(currentIndex, 1);
    }
    setExpandedRows(newExpandedRows);
  };

  const gotoNextPage = (index: number) => {
    setPage(index);
  };

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit);
    } else {
      setFrom(0);
    }
  };

  const nextPage = () => {
    if (from + limit < totalOrders) {
      setFrom(from + limit);
    }
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-xl-12 col-12 mb-5">
          {/* card */}
          <div className="card h-100 card-lg">
            <TableHeader
              statusOptions={
                orderStatusData?.data[orderStatusData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search"
              onChange={(e: any) => {
                setSearchParam(e.target.value);
              }}
              handleChange={(e: any) => setSelectFilter(e.target.value)}
              customFilter
              onFilter={() => {
                setOpen(true);
              }}
            />
            {/* card body */}
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="">
                    <tr>
                      {newOrderData?.tableColumn?.map((column: any) => (
                        <th key={column?.name}>
                          <span>{column?.name}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {newOrderData?.data.map((order: any, index: number) => (
                      <>
                        <tr key={index}>
                          <td>{order.po_id}</td>
                          <td>{order.product_name}</td>
                          <td>{order.seller_name}</td>
                          {order.type === 'self' ? (
                            <td>{order.deliver_by}</td>
                          ) : (
                            <td onClick={() => toggleExpand(index)} className='order-history-link'>
                              {order.deliver_by}
                              <img
                                src={
                                  expandedRows.includes(index)
                                    ? chevronUpIcon?.src
                                    : chevronDownIcon?.src
                                }
                                width={24}
                                height={24}
                                alt={
                                  expandedRows.includes(index)
                                    ? 'Collapse'
                                    : 'Expand'
                                }
                                className="ms-3 chevron-expand-icon"
                                onClick={() => toggleExpand(index)}
                              />
                            </td>
                          )}

                          <td>{order.price}</td>
                          <td>{order.createdAt}</td>
                          <td>{order.status}</td>
                          <td>
                            <Link
                              href={{
                                pathname: `app/order-history/${order.type}`,
                                query: { status: order?.status?.toLowerCase() },
                              }}
                            >
                              <img
                                src={viewIcon?.src}
                                className="cursor-pointer"
                                alt="view_order"
                                height={24}
                                width={24}
                              />
                            </Link>
                          </td>
                        </tr>
                        {expandedRows.includes(index) && (
                          <ExpandableContent
                            content={[
                              order.po_id,
                              order.price,
                              order.createdAt,
                              order.status,
                            ]}
                          />
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              {/* {count !== 0 && !isLoading && */}

              <>
                <span>
                  Showing {(page - 1) * limit + 1} to{' '}
                  {page === Math.ceil(totalOrders / limit)
                    ? count
                    : page * limit}{' '}
                  of {count} entries
                </span>
                {/* {totalOrders > limit && ( */}
                <nav aria-label="Page navigation example">
                  <ul className="pagination">
                    <li
                      onClick={() => page !== 1 && gotoNextPage(page - 1)}
                      className={`page-item ${
                        page === 1 && 'disabled'
                      } cursor-pointer`}
                    >
                      <a className="page-link pagination-footer-order">
                        Previous
                      </a>
                    </li>
                    {/* {Array(Math.ceil(totalOrders / limit))
                      ?.fill(0)
                      .map((item: any, i: number) => {
                        return (
                          <li
                            onClick={() => gotoNextPage(i + 1)}
                            key={i}
                            className={`page-item ${
                              page === i + 1 && 'active'
                            } cursor-pointer`}
                          >
                            <a className="page-link">{i + 1}</a>
                          </li>
                        );
                      })} */}
                    <li
                      onClick={() =>
                        page !== Math.ceil(totalOrders / limit) &&
                        gotoNextPage(page + 1)
                      }
                      className={`page-item ${
                        page >= Math.ceil(totalOrders / limit) && 'disabled'
                      } cursor-pointer`}
                    >
                      <a className="page-link pagination-footer-order">Next</a>
                    </li>
                  </ul>
                </nav>
                {/* )} */}
              </>
              {/* } */}
            </div>
          </div>
        </div>

        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
}

export default OrderHistory;
