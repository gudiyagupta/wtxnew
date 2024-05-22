'use client';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';

// Static imports
import productListData from '../../../data/buyer-order.json';
import { GET_ORDERS } from '../../../graphql/queries';
import TableHeader from '../../../components/table-header/TableHeader';
import Filters from '../../../components/modal/buyer-order-filter';

const OrderList = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [open, setOpen] = useState(false);
  const [selectFilter, setSelectFilter] = useState<any>({
    sortBy: 'oldest_to_latest',
    postedOn: '',
    transportedBy: [],
    status: [],
    fromDate: null,
    toDate: null,
  });

  useEffect(() => {
    // Fetch userid
    const userid = window.localStorage.getItem('userId') || '';
    setUserId(userid);
  }, []);

  console.log("selected filter", selectFilter);
  

  const filter: any = {
    buyerId: userId,
    ...(selectFilter?.toDate &&
      selectFilter?.fromDate && {
        dateFilter: {
          endDate: selectFilter?.toDate,
          startDate: selectFilter?.fromDate,
        },
      }),
    asc: selectFilter.sortBy === 'oldest_to_latest' ? true : false,
    orderStatus: selectFilter?.status?.length ? selectFilter?.status : null,
    transportedBy: selectFilter.transportedBy?.length
      ? selectFilter.transportedBy
      : null,
  };
  const { data, loading } = useQuery(GET_ORDERS, {
    variables: {
      input: filter,
    },
  });

  const getData = data?.searchOrders?.items;

  useEffect(() => {
    if (getData) {
      setOrders(getData);
    }
  }, [getData, selectFilter]);

  return (
    <Spinner show={loading}>
      <div className="container mt-4 mb-4 bg-white">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-center w-100">
            <div>
              <div className="tb-title">Order History</div>
            </div>

            <div className="w-100 w-sm-75">
              <TableHeader
                isCalendar={false}
                customFilter
                statusOptions={['Filter 1']}
                onFilter={() => {
                  setOpen(!open);
                }}
                searchPlaceholder="Search"
              />
            </div>
          </div>

          <hr />

          <div className="card-body p-0 pb-4">
            <div className="table-responsive">
              <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                <thead className="">
                  <tr>
                    {productListData?.data[
                      productListData?.data?.length - 1
                    ].tableColumn?.map((column: any) => (
                      <th key={column?.name} style={{ width: '5%' }}>
                        <span>{column?.name}</span>
                        <span
                          className={`${
                            !column?.status && 'd-none '
                          } cursor-pointer ml-5`}

                          // onClick={() => sortTable(column?.key)}
                        >
                          <i className="fa fa-fw fa-sort"></i>
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders?.length !== 0 ? (
                    orders?.map((product: any) => {
                      return (
                        <tr
                          key={product?.id}
                          /* onClick={() => router.push(`/app/product/${product?.id}`)} */ className="cursor-pointer"
                        >
                          <td>{product?.sellerPo?.poId || 'N/A'}</td>
                          <td className="text-truncate">
                            {product?.item?.name || 'N/A'}
                          </td>
                          <td>{product?.seller?.businessName || 'N/A'}</td>
                          <td>{product?.transportedBy || 'N/A'}</td>
                          <td>{`$ ${product?.total}`}</td>
                          <td>{moment(product?.createdAt).format('lll')}</td>
                          <td>{product?.orderStatus || 'N/A'}</td>
                          <td
                            className="link_button view-link"
                            onClick={() => {
                              router.push(`/app/orders/${product?.id}`);
                            }}
                          >
                            View
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr className="text-center py-3">
                      <td colSpan={9}>
                        <h3 className="m-0 text-muted py-4">
                          <i className="fa fa-warning me-2" />
                          No Products Available
                        </h3>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {open && (
            <Filters
              selectFilter={selectFilter}
              setSelectFilter={setSelectFilter}
              onClose={() => setOpen(false)}
            />
          )}
        </div>
      </div>
    </Spinner>
  );
};

export default OrderList;
