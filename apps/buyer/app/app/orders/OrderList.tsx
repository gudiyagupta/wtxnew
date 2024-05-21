/* eslint-disable*/
'use client';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import productListData from '../../../data/buyer-order.json';
import { SEARCH_ORDER } from '../../../graphql/queries';
import TableHeader from 'apps/buyer/components/table-header/TableHeader';
import Filters from 'apps/buyer/components/modal/buyer-order-filter';

const OrderList = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const [selectFilter, setSelectFilter] = useState<any>('ALL');
  const [userDetails, setUserDetails] = useState<any>(null);

  useEffect(() => {
    // Decode the JWT token when the component mounts
    var getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setUserDetails(decoded);
    }
  }, []);

  let sort = { field: 'createdAt', direction: 'desc' };
  let filter: any = {
    buyerId: userDetails?.userId ? userDetails?.userId : userDetails?.user_id,
  };
  if (selectFilter !== 'ALL') {
    filter = { ...filter, orderStatus: selectFilter };
  }
  const { data, loading } = useQuery(SEARCH_ORDER, {
    variables: {
      input: {
        sort: sort,
        filter: filter,
        limit: 5,
      },
    },
  });

  const getData = data?.searchOrders?.items;

  useEffect(() => {
    if (getData) {
      setOrders(getData);
    }
  }, [getData, selectFilter]);

  useEffect(() => {
    if (loading) {
      setSpinner(true);
    } else {
      setSpinner(false);
    }
  }, [loading]);
  const [productList, setProductList] = useState([
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 1,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 1,
      Status: 'Open',
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 2,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 2,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 3,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 3,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 4,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 4,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 5,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 5,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 6,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 6,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      productId: 7,
      pruductName: 'Mango',
      sellerName: 'james Powell',
      transportedBy: 'PPd',
      totalAmount: 1000,
      createdAt: '04-11-2024 13:00',
      DeliveryStatus: 7,
    },
  ]);
  return (
    <Spinner show={spinner}>
      <div className="container mt-4 mb-4 bg-white">
        <div>
          <div className="d-flex justify-content-between align-items-center">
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
                      <th key={column?.name}>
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
                  {productList.length !== 0 ? (
                    productList.map((product: any) => {
                      return (
                        <tr
                          key={product?.id}
                          /* onClick={() => router.push(`/app/product/${product?.id}`)} */ className="cursor-pointer"
                        >
                          <td>{product?.productId}</td>
                          <td>{product?.pruductName}</td>
                          <td>{product?.sellerName}</td>
                          <td>{product?.transportedBy}</td>
                          <td>{`$ ${product?.totalAmount}`}</td>
                          <td>{product?.createdAt}</td>
                          <td>
                            {product?.DeliveryStatus === 1
                              ? 'Open'
                              : product?.DeliveryStatus === 2
                              ? 'Ready For Logistics'
                              : product?.DeliveryStatus === 3
                              ? 'Processing'
                              : product?.DeliveryStatus === 4
                              ? 'In Transnit'
                              : product?.DeliveryStatus === 5
                              ? 'Delivered'
                              : product?.DeliveryStatus === 6
                              ? 'Returned'
                              : product?.DeliveryStatus === 7
                              ? 'Cancelled'
                              : ''}
                          </td>
                          <td
                            className="link_button view-link"
                            onClick={() => {
                              router.push(
                                `/app/orders/${product?.DeliveryStatus}`
                              );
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

          {open && <Filters onClose={() => setOpen(false)} />}
        </div>
      </div>
    </Spinner>
  );
};

export default OrderList;
